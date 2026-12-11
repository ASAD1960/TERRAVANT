import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  BellRing, Bug, ChartNoAxesCombined, CheckCheck,
  CloudSun, FlaskConical, Sprout,
} from "lucide-react";
import { Banner, Empty, PageHeader, Spinner } from "../../components/common/ui";
import { api } from "../../services/api";
import type { NotificationItem } from "../../types";
import { dateShort } from "../../utils/format";

type Filter = "all" | "unread" | "read";

function notificationIcon(title: string, message: string) {
  const value = `${title} ${message}`.toLowerCase();
  if (/disease|pest|infection|bug/.test(value)) return Bug;
  if (/weather|rain|wind|temperature/.test(value)) return CloudSun;
  if (/yield|harvest|production/.test(value)) return ChartNoAxesCombined;
  if (/fertilizer|fertiliser|nutrient|soil/.test(value)) return FlaskConical;
  if (/crop|plant|seed|growth/.test(value)) return Sprout;
  return BellRing;
}

export default function Notifications() {
  const qc = useQueryClient();
  const [filter, setFilter] = useState<Filter>("all");
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["notifications"],
    queryFn: () => api<NotificationItem[]>("/analytics/notifications"),
  });

  const read = useMutation({
    mutationFn: (id: string) =>
      api(`/analytics/notifications/${id}/read`, { method: "POST" }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["notifications"] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });

  const unreadCount = data?.filter((item) => !item.is_read).length ?? 0;
  const readCount = (data?.length ?? 0) - unreadCount;
  const filtered = useMemo(
    () => (data ?? []).filter((item) =>
      filter === "all" || (filter === "unread" ? !item.is_read : item.is_read)
    ),
    [data, filter],
  );

  return (
    <div className="tv-account-page tv-notifications-page">
      <PageHeader
        title="Notifications"
        subtitle="Stay informed about activity and updates across your farm."
      />

      {!isLoading && !error && (
        <section className="tv-notification-overview">
          <div className="tv-notification-overview-copy">
            <span className="tv-account-eyebrow">YOUR ACTIVITY</span>
            <h2>Notification centre</h2>
            <p>Important updates from your TERRAVANT workspace.</p>
          </div>
          <div className="tv-notification-overview-count">
            <span>Unread updates</span>
            <strong>{unreadCount}</strong>
            <small>{unreadCount === 1 ? "Needs your attention" : "Awaiting your attention"}</small>
          </div>
        </section>
      )}

      {isLoading ? <Spinner /> : error ? (
        <Banner kind="error">
          <p>{(error as Error).message}</p>
          <button type="button" className="btn-quiet mt-3" onClick={() => void refetch()}>
            Try again
          </button>
        </Banner>
      ) : (
        <>
          <div className="tv-notification-toolbar">
            <div className="tv-notification-filters" role="group" aria-label="Filter notifications">
              {([
                ["all", "All", data?.length ?? 0],
                ["unread", "Unread", unreadCount],
                ["read", "Read", readCount],
              ] as const).map(([key, label, count]) => (
                <button
                  type="button"
                  key={key}
                  aria-pressed={filter === key}
                  className={`tv-notification-filter ${filter === key ? "is-active" : ""}`}
                  onClick={() => setFilter(key)}
                >
                  {label}<span>{count}</span>
                </button>
              ))}
            </div>
            <span className="tv-notification-total">
              {data?.length ?? 0} total updates
            </span>
          </div>

          {!filtered.length ? (
            <div className="tv-notification-empty">
              <span className="tv-notification-empty-icon"><CheckCheck /></span>
              <Empty
                title={filter === "unread" ? "You're all caught up" : filter === "read" ? "No read notifications yet" : "No notifications yet"}
              />
              <p>{filter === "unread" ? "There are no unread updates waiting for you." : "New updates will appear here when available."}</p>
            </div>
          ) : (
            <ul className="tv-notification-list">
              {filtered.map((item) => {
                const Icon = notificationIcon(item.title, item.message);
                return (
                  <li
                    key={item.id}
                    className={`tv-notification-item ${item.is_read ? "is-read" : "is-unread"}`}
                  >
                    <span className={`tv-notification-symbol ${item.is_read ? "is-read" : "is-unread"}`}>
                      <Icon />
                    </span>
                    <div className="tv-notification-content">
                      <div className="tv-notification-title-row">
                        <p className="tv-notification-title">{item.title}</p>
                        {!item.is_read && <span className="tv-notification-new">NEW</span>}
                      </div>
                      <p>{item.message}</p>
                      <span className="tv-notification-date">{dateShort(item.created_at)}</span>
                    </div>
                    {!item.is_read && (
                      <button
                        type="button"
                        aria-busy={read.isPending}
                        disabled={read.isPending}
                        className="tv-notification-read-button"
                        onClick={() => read.mutate(item.id)}
                      >
                        <CheckCheck size={15} />
                        Mark read
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
          {read.error && <Banner kind="error">{(read.error as Error).message}</Banner>}
        </>
      )}
    </div>
  );
}

