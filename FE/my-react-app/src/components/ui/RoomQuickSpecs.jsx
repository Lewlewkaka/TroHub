import React from "react";
import { Maximize2, Users, ShieldCheck, DoorOpen } from "lucide-react";

/**
 * RoomQuickSpecs: Dải thông số nhanh của phòng (Diện tích, Sức chứa, Tiền cọc, Trạng thái)
 */
export default function RoomQuickSpecs({ area = "25 m²", capacity = "2 người", deposit = "2.5 triệu", status = "available" }) {
  const getStatusText = () => {
    switch (status) {
      case "available":
        return "Còn trống";
      case "occupied":
        return "Đã cho thuê";
      case "maintenance":
        return "Đang bảo trì";
      default:
        return "Còn trống";
    }
  };

  const getStatusColor = () => {
    switch (status) {
      case "available":
        return "text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50";
      case "occupied":
        return "text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/50";
      case "maintenance":
        return "text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/50";
      default:
        return "text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50";
    }
  };

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 rounded-2xl border border-gray-100 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-3 sm:p-4 shadow-sm gap-3 sm:gap-0 sm:divide-x divide-gray-100 dark:divide-neutral-800">
      {/* Diện tích */}
      <div className="flex items-center gap-3 sm:pl-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400">
          <Maximize2 className="w-5 h-5" />
        </div>
        <div>
          <span className="text-[11px] text-gray-400 dark:text-neutral-500 font-medium block">
            Diện tích
          </span>
          <b className="text-sm font-bold text-gray-900 dark:text-white">
            {area}
          </b>
        </div>
      </div>

      {/* Sức chứa */}
      <div className="flex items-center gap-3 sm:pl-5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/50 dark:text-indigo-400">
          <Users className="w-5 h-5" />
        </div>
        <div>
          <span className="text-[11px] text-gray-400 dark:text-neutral-500 font-medium block">
            Sức chứa
          </span>
          <b className="text-sm font-bold text-gray-900 dark:text-white">
            {capacity}
          </b>
        </div>
      </div>

      {/* Tiền cọc */}
      <div className="flex items-center gap-3 sm:pl-5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400">
          <ShieldCheck className="w-5 h-5" />
        </div>
        <div>
          <span className="text-[11px] text-gray-400 dark:text-neutral-500 font-medium block">
            Tiền cọc
          </span>
          <b className="text-sm font-bold text-gray-900 dark:text-white">
            {deposit}
          </b>
        </div>
      </div>

      {/* Trạng thái */}
      <div className="flex items-center gap-3 sm:pl-5">
        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${getStatusColor()}`}>
          <DoorOpen className="w-5 h-5" />
        </div>
        <div>
          <span className="text-[11px] text-gray-400 dark:text-neutral-500 font-medium block">
            Tình trạng
          </span>
          <b className="text-sm font-bold text-gray-900 dark:text-white">
            {getStatusText()}
          </b>
        </div>
      </div>
    </div>
  );
}
