import { useEffect } from "react";
import { X } from "lucide-react";
import TicketDetail from "../../pages/TicketDetail";

export default function PortalTicketModal({
  ticket,
  onClose,
  onTicketUpdated,
}) {
  useEffect(() => {
    if (!ticket) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow || "unset";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [ticket, onClose]);

  if (!ticket) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6">
      <div
        className="fixed inset-0 bg-neutral-900/60 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 flex h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-md border border-neutral-200 bg-white shadow-2xl dark:border-neutral-800 dark:bg-neutral-900">
        <div className="flex shrink-0 items-center justify-between gap-4 border-b border-neutral-200 px-5 py-3 dark:border-neutral-800">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-600 dark:text-neutral-500">
              Trạng thái yêu cầu xử lý
            </p>
            <p className="truncate text-sm font-semibold text-neutral-900 dark:text-white">
              {ticket.title}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-neutral-600 transition hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-3 sm:p-5">
          <TicketDetail
            ticket={ticket}
            onBack={onClose}
            backLabel="Đóng"
            className="min-h-full"
            replyToEmail={ticket.assigneeEmail}
            onTicketUpdated={onTicketUpdated}
          />
        </div>
      </div>
    </div>
  );
}
