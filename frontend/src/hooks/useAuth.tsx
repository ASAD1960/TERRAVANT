import { useQueryClient } from "@tanstack/react-query";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { api, restoreSession, setAuthLostHandler, tokens } from "../services/api";
import type { User } from "../types";

interface AuthState {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  hasRole: (...roles: string[]) => boolean;
}

const Ctx = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const qc = useQueryClient();

  const loadMe = useCallback(async () => {
    setUser(await api<User>("/users/me"));
  }, []);

  useEffect(() => {
    setAuthLostHandler(() => {
      setUser(null);
      qc.clear();
    });

    if (!tokens.refresh()) {
      setLoading(false);
      return;
    }

    let active = true;

    restoreSession()
      .then(async (restored) => {
        if (restored && active) await loadMe();
        else if (active) tokens.clear();
      })
      .catch(() => {
        if (active) tokens.clear();
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [loadMe, qc]);

  const login = useCallback(async (email: string, password: string) => {
    const t = await api<{ access_token: string; refresh_token: string }>("/auth/login", {
      json: { email, password },
    });
    tokens.set(t.access_token, t.refresh_token);
    await loadMe();
  }, [loadMe]);

  const logout = useCallback(async () => {
    try {
      await api("/auth/logout", { method: "POST" });
    } catch {
      // Best effort
    }
    tokens.clear();
    setUser(null);
    qc.clear();
  }, [qc]);

  const value = useMemo<AuthState>(() => ({
    user,
    loading,
    login,
    logout,
    hasRole: (...roles) => !!user && roles.some((role) => user.role_names.includes(role)),
  }), [user, loading, login, logout]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth(): AuthState {
  const value = useContext(Ctx);
  if (!value) throw new Error("useAuth must be used inside AuthProvider");
  return value;
}
