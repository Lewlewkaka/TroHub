import React from "react";
import { Maximize2, Users, ShieldCheck, DoorOpen } from "lucide-react";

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
        return "text-[#98c379] bg-[#98c379]/10";
      case "occupied":
        return "text-[#e06c75] bg-[#e06c75]/10";
      case "maintenance":
        return "text-[#e5c07b] bg-[#e5c07b]/10";
      default:
        return "text-[#98c379] bg-[#98c379]/10";
    }
  };

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 rounded-md border border-gray-100 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-3 sm:p-4 shadow-sm gap-3 sm:gap-0 sm:divide-x divide-neutral-100 dark:divide-neutral-800">
      
      <div className="flex items-center gap-3 sm:pl-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-[#61afef]/10 text-[#61afef]">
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

      
      <div className="flex items-center gap-3 sm:pl-5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-[#8296d2]/10 text-[#8296d2]">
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

      
      <div className="flex items-center gap-3 sm:pl-5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-[#e5c07b]/10 text-[#e5c07b]">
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

      
      <div className="flex items-center gap-3 sm:pl-5">
        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-md ${getStatusColor()}`}>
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
