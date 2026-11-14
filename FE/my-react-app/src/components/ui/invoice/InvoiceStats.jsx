import { CheckCircle2, Clock, CreditCard } from "lucide-react";

export default function InvoiceStats({
  totalExpected,
  totalCollected,
  totalRemaining,
}) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div className="rounded-md bg-white dark:bg-neutral-900 border border-gray-100 dark:border-neutral-800 shadow-sm p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="text-xs text-gray-400 dark:text-gray-500 font-medium">
              Tổng thu dự kiến
            </span>
            <h3 className="mt-1 text-lg font-bold text-gray-900 dark:text-white">
              {totalExpected.toLocaleString("vi-VN")} đ
            </h3>
          </div>
          <CreditCard
            className="h-6 w-6 shrink-0 text-neutral-400 dark:text-neutral-300"
            strokeWidth={1.6}
          />
        </div>
      </div>

      <div className="rounded-md bg-white dark:bg-neutral-900 border border-gray-100 dark:border-neutral-800 shadow-sm p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="text-xs text-gray-400 dark:text-gray-500 font-medium">
              Đã thu thực tế
            </span>
            <h3 className="mt-1 text-lg font-bold text-[#98c379]">
              {totalCollected.toLocaleString("vi-VN")} đ
            </h3>
          </div>
          <CheckCircle2
            className="h-6 w-6 shrink-0 text-neutral-400 dark:text-neutral-300"
            strokeWidth={1.6}
          />
        </div>
      </div>

      <div className="rounded-md bg-white dark:bg-neutral-900 border border-gray-100 dark:border-neutral-800 shadow-sm p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="text-xs text-gray-400 dark:text-gray-500 font-medium">
              Còn phải thu
            </span>
            <h3 className="mt-1 text-lg font-bold text-[#e5c07b]">
              {totalRemaining.toLocaleString("vi-VN")} đ
            </h3>
          </div>
          <Clock
            className="h-6 w-6 shrink-0 text-neutral-400 dark:text-neutral-300"
            strokeWidth={1.6}
          />
        </div>
      </div>
    </div>
  );
}
