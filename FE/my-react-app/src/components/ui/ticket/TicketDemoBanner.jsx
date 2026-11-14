import { AlertCircle, RefreshCw } from "lucide-react";

export default function TicketDemoBanner({ onRetry }) {
  return (
    <div className="flex flex-col gap-2 rounded-md border border-[#e5c07b]/30 bg-[#e5c07b]/10 px-4 py-3 text-xs text-[#e5c07b] sm:flex-row sm:items-center sm:justify-between">
      <span className="inline-flex items-center gap-2">
        <AlertCircle className="h-4 w-4 shrink-0" />
        Chưa kết nối được máy chủ — đang hiển thị dữ liệu mẫu để xem UI.
      </span>
      <button
        type="button"
        onClick={onRetry}
        className="inline-flex w-fit items-center gap-1.5 rounded-md border border-[#e5c07b]/40 bg-white px-3 py-1.5 font-semibold text-[#e5c07b] transition hover:bg-[#e5c07b]/20 dark:border-[#e5c07b]/30 dark:bg-neutral-900 dark:hover:bg-neutral-800"
      >
        <RefreshCw className="h-3.5 w-3.5" />
        Kết nối lại
      </button>
    </div>
  );
}
