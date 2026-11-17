import { PlugZap, Waves, TrendingUp, CheckCircle2 } from "lucide-react";

export default function MeterStats({
  isElec,
  totalRecorded,
  totalRooms,
  progressPercent,
  totalConsumption,
  totalMoney,
  unitLabel,
}) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div className="rounded-md bg-white dark:bg-neutral-900 border border-gray-100 dark:border-neutral-800 shadow-sm p-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="text-xs text-gray-600 dark:text-gray-500 font-medium">
              Tiến độ ghi số
            </span>
            <h3 className="mt-1 text-base font-bold text-gray-900 dark:text-white">
              {totalRecorded}/{totalRooms} phòng{" "}
              <span className="text-xs text-gray-600 dark:text-gray-400 font-normal">
                ({progressPercent}%)
              </span>
            </h3>
          </div>
          {isElec ? (
            <PlugZap
              className="h-5 w-5 shrink-0 text-neutral-600 dark:text-neutral-300"
              strokeWidth={1.6}
            />
          ) : (
            <Waves
              className="h-5 w-5 shrink-0 text-neutral-600 dark:text-neutral-300"
              strokeWidth={1.6}
            />
          )}
        </div>
      </div>

      <div className="rounded-md bg-white dark:bg-neutral-900 border border-gray-100 dark:border-neutral-800 shadow-sm p-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="text-xs text-gray-600 dark:text-gray-500 font-medium">
              Tổng tiêu thụ {isElec ? "Điện" : "Nước"}
            </span>
            <h3 className="mt-1 text-base font-bold text-[#8e44ad] dark:text-[#c678dd]">
              {totalConsumption.toLocaleString("vi-VN")} {unitLabel}
            </h3>
          </div>
          <TrendingUp
            className="h-5 w-5 shrink-0 text-neutral-600 dark:text-neutral-300"
            strokeWidth={1.6}
          />
        </div>
      </div>

      <div className="rounded-md bg-white dark:bg-neutral-900 border border-gray-100 dark:border-neutral-800 shadow-sm p-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="text-xs text-gray-600 dark:text-gray-500 font-medium">
              Tổng tiền {isElec ? "Điện" : "Nước"} tạm tính
            </span>
            <h3 className="mt-1 text-base font-bold text-[#2f7d32] dark:text-[#98c379]">
              {totalMoney.toLocaleString("vi-VN")} đ
            </h3>
          </div>
          <CheckCircle2
            className="h-5 w-5 shrink-0 text-neutral-600 dark:text-neutral-300"
            strokeWidth={1.6}
          />
        </div>
      </div>
    </div>
  );
}
