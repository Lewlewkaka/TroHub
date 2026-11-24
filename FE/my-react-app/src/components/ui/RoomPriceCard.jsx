import React from "react";
import { CalendarCheck, Loader2 } from "lucide-react";

export default function RoomPriceCard({
  priceDisplay = "2.5 triệu",
  priceUnit = "tháng",
  deposit = "2.5 triệu",
  estimatedTotal = "5.0 triệu",
  onBook,
  loading = false,
}) {
  return (
    <div className="w-full lg:w-80 shrink-0 rounded-md border border-[#e5c07b]/80 dark:border-[#e5c07b]/30 bg-gradient-to-br from-[#e5c07b]/40 via-white to-[#d19a66]/30 dark:from-neutral-900 dark:via-neutral-900 dark:to-[#e5c07b]/20 p-5 shadow-sm">
      <div className="text-[11px] font-bold text-gray-600 dark:text-neutral-400 tracking-wider uppercase">
        Giá thuê mỗi tháng
      </div>
      <div className="mt-1 flex items-baseline gap-1.5">
        <span className="text-3xl font-black text-[#e06c75] tracking-tight">
          {priceDisplay}
        </span>
        <span className="text-sm font-semibold text-gray-600 dark:text-neutral-400">
          /{priceUnit}
        </span>
      </div>

      <div className="mt-4 pt-3.5 border-t border-[#e5c07b]/30 dark:border-neutral-800 grid grid-cols-2 gap-3 text-xs">
        <div>
          <span className="text-gray-600 dark:text-neutral-400 block text-[11px]">
            Tiền đặt cọc
          </span>
          <b className="text-gray-800 dark:text-gray-200 font-semibold">
            {deposit}
          </b>
        </div>
        <div>
          <span className="text-gray-600 dark:text-neutral-400 block text-[11px]">
            Dự kiến dọn vào
          </span>
          <b className="text-gray-800 dark:text-gray-200 font-semibold">
            {estimatedTotal}
          </b>
        </div>
      </div>

      {onBook && (
        <button
          type="button"
          onClick={onBook}
          disabled={loading}
          className="mt-4 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-[#e5c07b] px-4 py-3 text-sm font-bold text-neutral-950 shadow-md transition hover:bg-[#e5c07b]/85 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <CalendarCheck className="h-4 w-4" />
          )}
          {loading ? "Đang đặt..." : "Đặt phòng"}
        </button>
      )}
    </div>
  );
}
