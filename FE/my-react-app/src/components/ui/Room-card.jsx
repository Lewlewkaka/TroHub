import React from "react";
import { DoorClosed, Banknote, Building2 } from "lucide-react";

export default function RoomCard({ room, actionButton }) {
  const statusConfig = {
    EMPTY: { label: "Còn trống", style: "bg-[#98c379]/10 text-[#98c379] border-[#98c379]/30" },
    RENTED: { label: "Đã thuê", style: "bg-[#61afef]/10 text-[#61afef] border-[#61afef]/30" },
    MAINTENANCE: { label: "Bảo trì", style: "bg-[#e5c07b]/10 text-[#e5c07b] border-[#e5c07b]/30" },
    FROZEN: { label: "Đã đóng", style: "bg-[#e06c75]/10 text-[#e06c75] border-[#e06c75]/30" },
    EMPTY_FROZEN: { label: "Tạm đóng · Trống", style: "bg-[#e06c75]/10 text-[#e06c75] border-[#e06c75]/30" },
    RENTED_FROZEN: { label: "Tạm đóng · Đang thuê", style: "bg-[#e06c75]/10 text-[#e06c75] border-[#e06c75]/30" },
    MAINTENANCE_FROZEN: { label: "Tạm đóng · Bảo trì", style: "bg-[#e06c75]/10 text-[#e06c75] border-[#e06c75]/30" },
    available: { label: "Còn trống", style: "bg-[#98c379]/10 text-[#98c379] border-[#98c379]/30" },
    occupied: { label: "Đã thuê", style: "bg-[#61afef]/10 text-[#61afef] border-[#61afef]/30" },
    maintenance: { label: "Bảo trì", style: "bg-[#e5c07b]/10 text-[#e5c07b] border-[#e5c07b]/30" },
    frozen: { label: "Đã đóng", style: "bg-[#e06c75]/10 text-[#e06c75] border-[#e06c75]/30" },
  }[room.status] || { label: room.status, style: "bg-gray-50 text-gray-700 border-gray-200 dark:bg-neutral-800 dark:text-gray-300 dark:border-neutral-700" };

  return (
    <div className="flex flex-col justify-between rounded-md border border-gray-100 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 shadow-sm hover:shadow-xl dark:hover: cursor-pointer hover: hover:-translate-y-1 transition-all duration-300 ease-out">
      <div>
        
        <div className="flex items-center justify-between border-b border-gray-50 dark:border-neutral-800 pb-3 mb-3">
          <div className="flex items-center gap-2.5">
            <DoorClosed
              className="h-6 w-6 shrink-0 text-neutral-600 dark:text-neutral-300"
              strokeWidth={1.6}
            />
            <span className="font-bold text-gray-900 dark:text-white text-base">{room.room_number}</span>
          </div>
          <span className={`px-2.5 py-1 text-xs font-semibold rounded border ${statusConfig.style}`}>
            {statusConfig.label}
          </span>
        </div>

        
        <div className="space-y-2 text-xs text-gray-600 dark:text-gray-400">
          <div className="flex items-center gap-2">
            <Building2 className="w-3.5 h-3.5 text-gray-600 dark:text-gray-500" />
            <span className="truncate">{room.house_name}</span>
          </div>
          <div className="flex items-center gap-2">
            <Banknote className="w-3.5 h-3.5 text-gray-600 dark:text-gray-500" />
            <span className="font-semibold text-gray-800 dark:text-gray-200">
              {room.price?.toLocaleString("vi-VN")} đ/tháng
            </span>
          </div>
        </div>
      </div>

      
      {actionButton && (
        <div className="mt-4 pt-3 border-t border-gray-50 dark:border-neutral-800 flex justify-end">
          {actionButton}
        </div>
      )}
    </div>
  );
}