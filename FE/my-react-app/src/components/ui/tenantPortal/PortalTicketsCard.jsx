import { useEffect, useState } from "react";
import { ChevronRight, Loader2, MessageSquare } from "lucide-react";
import api from "../../util/api";
import Badge from "../Badge";

const STATUS_CONFIG = {
  OPEN: { label: "Chờ tiếp nhận", variant: "warning" },
  IN_PROGRESS: { label: "Đang xử lý", variant: "info" },
  RESOLVED: { label: "Đã giải quyết", variant: "success" },
  CLOSED: { label: "Đã đóng", variant: "neutral" },
};

const formatDateTime = (value) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export default function PortalTicketsCard({ refreshKey = 0, onOpenTicket }) {
  const [tickets, setTickets] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    const loadTickets = async () => {
      try {
        const data = await api.get("/api/ticket");
        if (cancelled) return;
        setTickets(Array.isArray(data) ? data : []);
        setError("");
      } catch (err) {
        if (cancelled) return;
        setTickets([]);
        setError(err.message || "Không tải được yêu cầu đã gửi");
      }
    };

    setIsLoading(true);
    loadTickets().finally(() => {
      if (!cancelled) setIsLoading(false);
    });

    window.addEventListener("focus", loadTickets);

    return () => {
      cancelled = true;
      window.removeEventListener("focus", loadTickets);
    };
  }, [refreshKey]);

  return (
    <section className="flex h-full flex-col rounded-md border border-neutral-200 bg-white p-5 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <MessageSquare className="h-4 w-4 text-[#61afef]" />
          <h2 className="text-sm font-semibold text-neutral-950 dark:text-white">
            Trạng thái yêu cầu xử lý
          </h2>
        </div>
        {!isLoading && !error && (
          <span className="text-[11px] text-neutral-600 dark:text-neutral-500">
            {tickets.length} yêu cầu
          </span>
        )}
      </div>

      {isLoading ? (
        <div className="mt-3 flex items-center gap-2 text-xs text-neutral-600 dark:text-neutral-400">
          <Loader2 className="h-3.5 w-3.5 animate-spin text-[#61afef]" />
          Đang tải yêu cầu...
        </div>
      ) : error ? (
        <p className="mt-3 text-xs text-[#e06c75]">{error}</p>
      ) : tickets.length === 0 ? (
        <p className="mt-3 text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
          Bạn chưa gửi yêu cầu nào. Dùng mục Báo sự cố / Góp ý để gửi tới chủ trọ.
        </p>
      ) : (
        <div className="mt-2 max-h-72 divide-y divide-neutral-100 overflow-y-auto pr-1 dark:divide-neutral-800">
          {tickets.map((ticket) => {
            const status = STATUS_CONFIG[ticket.status] || STATUS_CONFIG.OPEN;

            return (
              <button
                key={ticket.id}
                type="button"
                onClick={() => onOpenTicket(ticket)}
                className="flex w-full items-start justify-between gap-3 rounded-md px-1 py-3 text-left transition hover:bg-neutral-50 dark:hover:bg-neutral-800/50"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-neutral-900 dark:text-white">
                    {ticket.title}
                  </p>
                  <p className="mt-0.5 text-[11px] text-neutral-600 dark:text-neutral-500">
                    Gửi {formatDateTime(ticket.createdAt)}
                    {ticket.updatedAt &&
                      formatDateTime(ticket.updatedAt) !==
                        formatDateTime(ticket.createdAt) &&
                      ` · Cập nhật ${formatDateTime(ticket.updatedAt)}`}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <Badge variant={status.variant} dot size="xs">
                    {status.label}
                  </Badge>
                  <ChevronRight className="h-4 w-4 text-neutral-400" />
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
