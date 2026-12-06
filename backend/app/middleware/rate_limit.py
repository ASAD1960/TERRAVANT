import hashlib
import logging
import threading
import time
import uuid
from collections import defaultdict, deque

from fastapi import HTTPException, Request
from redis import Redis
from redis.exceptions import RedisError

from app.core.config import get_settings

log = logging.getLogger("terravant.rate_limit")

_hits: dict[str, deque] = defaultdict(deque)
_reset_requests: dict[str, float] = {}
_reset_lock = threading.Lock()
_redis_client: Redis | None = None

_WINDOW_MS = 60_000

_SLIDING_WINDOW_SCRIPT = """
local now = tonumber(ARGV[1])
local window = tonumber(ARGV[2])
local limit = tonumber(ARGV[3])
local member = ARGV[4]
local cutoff = now - window

redis.call("ZREMRANGEBYSCORE", KEYS[1], "-inf", cutoff)

local count = redis.call("ZCARD", KEYS[1])
if count >= limit then
    return 0
end

redis.call("ZADD", KEYS[1], now, member)
redis.call("PEXPIRE", KEYS[1], window + 1000)
return 1
"""


def initialize_rate_limiter() -> None:
    """Connect to Redis and verify availability during application startup."""
    global _redis_client

    settings = get_settings()
    if not settings.REDIS_URL:
        return

    client = Redis.from_url(
        settings.REDIS_URL,
        decode_responses=True,
        socket_connect_timeout=2,
        socket_timeout=2,
        health_check_interval=30,
    )

    try:
        client.ping()
    except RedisError as exc:
        client.close()
        if getattr(settings, 'is_prod', False):
            raise RuntimeError("Redis is required but unavailable") from exc
        log.warning("Redis unavailable; using in-memory development limiter")
        return

    _redis_client = client
    log.info("Redis-backed authentication rate limiter enabled")


def close_rate_limiter() -> None:
    """Close the Redis connection during application shutdown."""
    global _redis_client

    if _redis_client is not None:
        _redis_client.close()
        _redis_client = None



def rate_limiter_ready() -> bool:
    """Report whether the configured production rate limiter is reachable."""
    settings = get_settings()

    if _redis_client is None:
        return not getattr(settings, "is_prod", False)

    try:
        return bool(_redis_client.ping())
    except RedisError:
        log.exception("Redis readiness check failed")
        return False


def _memory_rate_limit(key: str, limit: int) -> None:
    now = time.monotonic()
    hits = _hits[key]

    while hits and now - hits[0] > 60:
        hits.popleft()

    if len(hits) >= limit:
        raise HTTPException(
            status_code=429,
            detail="Too many requests. Try again in a minute.",
        )

    hits.append(now)



def password_reset_allowed(email: str, cooldown_seconds: int = 900) -> bool:
    """Allow one password-reset request per normalized email per cooldown."""
    settings = get_settings()
    normalized = email.strip().lower()
    email_hash = hashlib.sha256(normalized.encode("utf-8")).hexdigest()
    redis_key = f"terravant:rate-limit:password-reset:{email_hash}"

    if _redis_client is not None:
        try:
            return bool(_redis_client.set(
                redis_key, "1", ex=cooldown_seconds, nx=True
            ))
        except RedisError:
            if getattr(settings, "is_prod", False):
                log.exception("Redis password-reset limiter unavailable")
                return False
            log.warning("Redis unavailable; using development reset cooldown")

    elif getattr(settings, "is_prod", False):
        log.error("Redis password-reset limiter unavailable in production")
        return False

    now = time.monotonic()
    with _reset_lock:
        expires_at = _reset_requests.get(email_hash, 0.0)
        if expires_at > now:
            return False

        _reset_requests[email_hash] = now + cooldown_seconds

        # Periodically discard expired entries to bound memory use.
        if len(_reset_requests) > 10_000:
            expired = [
                key for key, expiry in _reset_requests.items()
                if expiry <= now
            ]
            for key in expired:
                _reset_requests.pop(key, None)

    return True


def auth_rate_limit(request: Request) -> None:
    """Apply an atomic shared Redis limit, or a development-only local fallback."""
    settings = get_settings()
    limit = settings.RATE_LIMIT_AUTH_PER_MIN
    host = request.client.host if request.client else "unknown"
    raw_key = f"{host}:{request.url.path}"
    key_hash = hashlib.sha256(raw_key.encode()).hexdigest()

    if _redis_client is not None:
        try:
            allowed = _redis_client.eval(
                _SLIDING_WINDOW_SCRIPT,
                1,
                f"terravant:rate-limit:auth:{key_hash}",
                int(time.time() * 1000),
                _WINDOW_MS,
                limit,
                uuid.uuid4().hex,
            )
        except RedisError as exc:
            if getattr(settings, 'is_prod', False):
                log.exception("Redis rate limiter unavailable")
                raise HTTPException(
                    status_code=503,
                    detail="Authentication service temporarily unavailable.",
                ) from exc
            log.warning("Redis request failed; using development fallback")
        else:
            if not allowed:
                raise HTTPException(
                    status_code=429,
                    detail="Too many requests. Try again in a minute.",
                )
            return

    elif getattr(settings, 'is_prod', False):
        raise HTTPException(
            status_code=503,
            detail="Authentication rate limiter unavailable.",
        )

    _memory_rate_limit(key_hash, limit)

_LOGIN_ATTEMPT_SCRIPT = """
local count = redis.call("INCR", KEYS[1])
if count == 1 then
    redis.call("EXPIRE", KEYS[1], ARGV[1])
end
return count
"""


_login_attempts: dict[str, tuple[int, float]] = {}
_login_attempt_lock = threading.Lock()


def _login_attempt_key(email: str, client_ip: str) -> str:
    normalized = email.strip().lower()
    raw = f"{normalized}\\0{client_ip}"
    return hashlib.sha256(raw.encode("utf-8")).hexdigest()


def login_attempt_allowed(
    email: str,
    client_ip: str,
    limit: int = 5,
    window_seconds: int = 900,
) -> bool:
    """Consume one login attempt per email/IP pair within a fixed window."""
    settings = get_settings()
    key_hash = _login_attempt_key(email, client_ip)
    redis_key = f"terravant:rate-limit:login:{key_hash}"

    if _redis_client is not None:
        try:
            count = _redis_client.eval(
                _LOGIN_ATTEMPT_SCRIPT,
                1,
                redis_key,
                window_seconds,
            )
            return count <= limit
        except RedisError:
            if getattr(settings, "is_prod", False):
                log.exception("Redis login-attempt limiter unavailable")
                raise HTTPException(
                    status_code=503,
                    detail="Authentication service temporarily unavailable.",
                )
            log.warning("Redis login limiter unavailable; using memory fallback")

    elif getattr(settings, "is_prod", False):
        log.error("Redis login-attempt limiter unavailable in production")
        raise HTTPException(
            status_code=503,
            detail="Authentication rate limiter unavailable.",
        )

    now = time.monotonic()
    with _login_attempt_lock:
        count, expires_at = _login_attempts.get(key_hash, (0, 0.0))

        if expires_at <= now:
            count = 0
            expires_at = now + window_seconds

        count += 1
        _login_attempts[key_hash] = (count, expires_at)

        if len(_login_attempts) > 10_000:
            expired = [
                key for key, (_, expiry) in _login_attempts.items()
                if expiry <= now
            ]
            for key in expired:
                _login_attempts.pop(key, None)

    return count <= limit


def clear_login_attempts(email: str, client_ip: str) -> None:
    """Clear the email/IP attempt counter after successful authentication."""
    settings = get_settings()
    key_hash = _login_attempt_key(email, client_ip)
    redis_key = f"terravant:rate-limit:login:{key_hash}"

    if _redis_client is not None:
        try:
            _redis_client.delete(redis_key)
        except RedisError:
            log.exception("Could not clear Redis login-attempt counter")
    elif getattr(settings, "is_prod", False):
        log.error("Cannot clear login-attempt counter: Redis unavailable")

    with _login_attempt_lock:
        _login_attempts.pop(key_hash, None)

