import React from "react";
import { DoorClosed, Users, Banknote, Building2 } from "lucide-react";

export default function RoomCard({ room, actionButton }) {
  // Cấu hình màu badge theo status
  const statusConfig = {
    available: { label: "Còn trống", style: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-400 dark:border-emerald-800/60" },
    occupied: { label: "Đã thuê", style: "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/50 dark:text-blue-400 dark:border-blue-800/60" },
    maintenance: { label: "Bảo trì", style: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-400 dark:border-amber-800/60" },
  }[room.status] || { label: room.status, style: "bg-gray-50 text-gray-700 border-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-700" };

  return (
    <div className="flex flex-col justify-between rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 p-5 shadow-sm hover:shadow-xl dark:hover:shadow-gray-950/60 cursor-pointer hover:shadow-gray-200/80 hover:-translate-y-1 transition-all duration-300 ease-out">
      <div>
        {/* Header của Card: Số phòng & Trạng thái */}
        <div className="flex items-center justify-between border-b border-gray-50 dark:border-gray-800 pb-3 mb-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400">
              <DoorClosed className="w-5 h-5" />
            </div>
            <span className="font-bold text-gray-900 dark:text-white text-base">{room.room_number}</span>
          </div>
          <span className={`px-2.5 py-1 text-xs font-semibold rounded-lg border ${statusConfig.style}`}>
            {statusConfig.label}
          </span>
        </div>

        {/* Thông tin cơ bản của phòng */}
        <div className="space-y-2 text-xs text-gray-600 dark:text-gray-400">
          <div className="flex items-center gap-2">
            <Building2 className="w-3.5 h-3.5 text-gray-400 dark:text-gray-500" />
            <span className="truncate">{room.house_name}</span>
          </div>
          <div className="flex items-center gap-2">
            <Banknote className="w-3.5 h-3.5 text-gray-400 dark:text-gray-500" />
            <span className="font-semibold text-gray-800 dark:text-gray-200">
              {room.price?.toLocaleString("vi-VN")} đ/tháng
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Users className="w-3.5 h-3.5 text-gray-400 dark:text-gray-500" />
            <span>Sức chứa: <b className="text-gray-800 dark:text-gray-200">{room.current_renters || 0}/{room.max_renters}</b> người</span>
          </div>
        </div>
      </div>

      {/* Nút thao tác riêng cho từng trang (Dynamic Action) */}
      {actionButton && (
        <div className="mt-4 pt-3 border-t border-gray-50 dark:border-gray-800 flex justify-end">
          {actionButton}
        </div>
      )}
    </div>
  );
}