import React from "react";
import { ArrowLeft, Printer, ExternalLink } from "lucide-react";
import Badge from "./Badge";

const STATUS_CONFIG = {
  OPEN: { label: "Chờ tiếp nhận", variant: "warning" },
  IN_PROGRESS: { label: "Đang xử lý", variant: "info" },
  RESOLVED: { label: "Đã giải quyết", variant: "success" },
  CLOSED: { label: "Đã đóng", variant: "neutral" },
};

export default function GmailHeader({
  title,
  status,
  onBack,
  onPrint,
  onResolve,
  onClose,
}) {
  const statusCfg = STATUS_CONFIG[status] || STATUS_CONFIG.OPEN;

  const actionBtnCls =
    "inline-flex items-center rounded-md bg-neutral-100 px-2.5 py-1 text-[11px] font-semibold text-neutral-600 transition hover:bg-neutral-800 hover:text-white disabled:cursor-not-allowed disabled:opacity-40 dark:bg-neutral-800 dark:text-neutral-200 dark:hover:bg-neutral-100 dark:hover:text-neutral-800";

  return (
    <div className="flex flex-col gap-3 border-b border-neutral-200 dark:border-neutral-800">
      {/* Top navigation row */}
      <div className="flex items-center py-1 pl-0 pr-1 justify-between">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1 text-xs font-medium text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white pl-0.5 pr-2 py-1 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Hộp thư đến</span>
        </button>

        <div className="flex items-center gap-2">
          {status && (
            <Badge variant={statusCfg.variant} dot size="xs">
              {statusCfg.label}
            </Badge>
          )}

          {/* Nút xử lý nhanh — chỉ truyền vào khi là Admin/Chủ trọ */}
          {onResolve && (
            <button
              type="button"
              onClick={onResolve}
              disabled={status === "RESOLVED"}
              className={actionBtnCls}
            >
              Đã giải quyết
            </button>
          )}
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              disabled={status === "CLOSED"}
              className={actionBtnCls}
            >
              Đóng
            </button>
          )}

          <button
            type="button"
            onClick={onPrint || (() => window.print())}
            title="In tất cả"
            className="p-1.5 text-neutral-500 hover:text-neutral-800 dark:text-neutral-400 dark:hover:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-full transition"
          >
            <Printer className="w-4 h-4" />
          </button>
          <button
            type="button"
            title="Mở trong cửa sổ mới"
            className="p-1.5 text-neutral-500 hover:text-neutral-800 dark:text-neutral-400 dark:hover:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-full transition"
          >
            <ExternalLink className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Email Subject Title */}
      <div className="pt-1">
        <h1 className="text-xl sm:text-2xl font-normal text-neutral-800 dark:text-neutral-100 tracking-tight leading-snug">
          {title || "(Không có chủ đề)"}
        </h1>
      </div>
    </div>
  );
}
