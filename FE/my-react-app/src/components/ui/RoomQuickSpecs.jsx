import React from "react";
import { Maximize2, Users, ShieldCheck, DoorOpen } from "lucide-react";

export default function RoomQuickSpecs({ area = "25 m²", capacity = "2 người", deposit = "2.5 triệu", status = "available" }) {
  const getStatusText = () => {
    switch (status) {
      case "available":
      case "empty":
        return "Còn trống";
      case "occupied":
      case "rented":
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
      case "empty":
        return "text-[#2f7d32] dark:text-[#98c379]";
      case "occupied":
      case "rented":
        return "text-[#c0392b] dark:text-[#e06c75]";
      case "maintenance":
        return "text-[#9a6700] dark:text-[#e5c07b]";
      default:
        return "text-[#2f7d32] dark:text-[#98c379]";
    }
  };

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 rounded-md border border-gray-100 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-3 sm:p-4 shadow-sm gap-3 sm:gap-0 sm:divide-x divide-neutral-100 dark:divide-neutral-800">
      
      <div className="flex items-center gap-2.5 sm:pl-3">
        <Maximize2 className="h-5 w-5 shrink-0 text-[#2b6cb0] dark:text-[#61afef]" strokeWidth={1.6} />
        <div>
          <span className="text-[11px] text-gray-600 dark:text-neutral-500 font-medium block">
            Diện tích
          </span>
          <b className="text-sm font-bold text-gray-900 dark:text-white">
            {area}
          </b>
        </div>
      </div>

      
      <div className="flex items-center gap-2.5 sm:pl-5">
        <Users className="h-5 w-5 shrink-0 text-[#5364a8] dark:text-[#8296d2]" strokeWidth={1.6} />
        <div>
          <span className="text-[11px] text-gray-600 dark:text-neutral-500 font-medium block">
            Sức chứa
          </span>
          <b className="text-sm font-bold text-gray-900 dark:text-white">
            {capacity}
          </b>
        </div>
      </div>

      
      <div className="flex items-center gap-2.5 sm:pl-5">
        <ShieldCheck className="h-5 w-5 shrink-0 text-[#9a6700] dark:text-[#e5c07b]" strokeWidth={1.6} />
        <div>
          <span className="text-[11px] text-gray-600 dark:text-neutral-500 font-medium block">
            Tiền cọc
          </span>
          <b className="text-sm font-bold text-gray-900 dark:text-white">
            {deposit}
          </b>
        </div>
      </div>

      
      <div className="flex items-center gap-2.5 sm:pl-5">
        <DoorOpen className={`h-5 w-5 shrink-0 ${getStatusColor()}`} strokeWidth={1.6} />
        <div>
          <span className="text-[11px] text-gray-600 dark:text-neutral-500 font-medium block">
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
