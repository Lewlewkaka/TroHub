import { useEffect, useState } from "react";
import { Bell, Loader2 } from "lucide-react";
import api from "../../util/api";
import Badge from "../Badge";

const ALLOWED_ROLES = new Set(["LANDLORD", "SUPER_ADMIN"]);

const formatDateTime = (value) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export default function PortalNotificationsCard({ refreshKey = 0 }) {
  const [notifications, setNotifications] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    const loadNotifications = async () => {
      try {
        const data = await api.get("/notifications?limit=50");
        if (cancelled) return;
        const items = Array.isArray(data) ? data : [];
        setNotifications(
          items.filter((item) => ALLOWED_ROLES.has(item.senderRole)),
        );
        setError("");
      } catch (err) {
        if (cancelled) return;
        setNotifications([]);
        setError(err.message || "Không tải được thông báo");
      }
    };

    setIsLoading(true);
    loadNotifications().finally(() => {
      if (!cancelled) setIsLoading(false);
    });

    window.addEventListener("focus", loadNotifications);

    return () => {
      cancelled = true;
      window.removeEventListener("focus", loadNotifications);
    };
  }, [refreshKey]);

  const handleMarkRead = async (notification) => {
    if (notification.isRead) return;

    setNotifications((prev) =>
      prev.map((item) =>
        item.id === notification.id ? { ...item, isRead: true } : item,
      ),
    );

    try {
      await api.patch(`/notifications/${notification.id}/read`);
    } catch {
      setNotifications((prev) =>
        prev.map((item) =>
          item.id === notification.id ? { ...item, isRead: false } : item,
        ),
      );
    }
  };

  const unreadCount = notifications.filter((item) => !item.isRead).length;

  return (
    <section className="flex h-full flex-col rounded-md border border-neutral-200 bg-white p-5 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Bell className="h-4 w-4 text-[#e5c07b]" />
          <h2 className="text-sm font-semibold text-neutral-950 dark:text-white">
            Thông báo
          </h2>
        </div>
        {!isLoading && !error && unreadCount > 0 && (
          <Badge variant="info" dot size="xs">
            {unreadCount} chưa đọc
          </Badge>
        )}
      </div>

      {isLoading ? (
        <div className="mt-3 flex items-center gap-2 text-xs text-neutral-600 dark:text-neutral-400">
          <Loader2 className="h-3.5 w-3.5 animate-spin text-[#61afef]" />
          Đang tải thông báo...
        </div>
      ) : error ? (
        <p className="mt-3 text-xs text-[#e06c75]">{error}</p>
      ) : notifications.length === 0 ? (
        <p className="mt-3 text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
          Chưa có thông báo nào từ chủ trọ hoặc ban quản trị.
        </p>
      ) : (
        <div className="mt-2 max-h-72 divide-y divide-neutral-100 overflow-y-auto pr-1 dark:divide-neutral-800">
          {notifications.map((notification) => (
            <button
              key={notification.id}
              type="button"
              onClick={() => handleMarkRead(notification)}
              className="flex w-full items-start gap-3 rounded-md px-1 py-3 text-left transition hover:bg-neutral-50 dark:hover:bg-neutral-800/50"
            >
              <span
                className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                  notification.isRead
                    ? "bg-neutral-200 dark:bg-neutral-700"
                    : "bg-[#61afef]"
                }`}
              />
              <div className="min-w-0">
                <p
                  className={`text-sm ${
                    notification.isRead
                      ? "font-medium text-neutral-700 dark:text-neutral-300"
                      : "font-semibold text-neutral-900 dark:text-white"
                  }`}
                >
                  {notification.title}
                </p>
                <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
                  {notification.content}
                </p>
                <p className="mt-1 text-[11px] text-neutral-600 dark:text-neutral-500">
                  {notification.senderName || "Ban quản trị"} ·{" "}
                  {formatDateTime(notification.createdAt)}
                </p>
              </div>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
