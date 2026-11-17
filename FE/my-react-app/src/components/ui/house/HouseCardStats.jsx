import React from "react";

export default function HouseCardStats({ roomCount, occupiedRooms, empty }) {
  return (
    <div className="mb-4 grid grid-cols-3 gap-2 rounded-md border border-gray-100 bg-gray-50 p-3 text-xs dark:border-neutral-800 dark:bg-neutral-800/60">
      <div>
        <span className="block text-[10px] font-medium uppercase tracking-wider text-gray-600 dark:text-gray-400">
          Tổng
        </span>
        <b className="text-sm text-gray-900 dark:text-white">
          {roomCount} phòng
        </b>
      </div>
      <div>
        <span className="block text-[10px] font-medium uppercase tracking-wider text-gray-600 dark:text-gray-400">
          Đang thuê
        </span>
        <b className="text-sm text-[#98c379]">
          {occupiedRooms}
        </b>
      </div>
      <div>
        <span className="block text-[10px] font-medium uppercase tracking-wider text-gray-600 dark:text-gray-400">
          Còn trống
        </span>
        <b className="text-sm text-[#e5c07b]">{empty}</b>
      </div>
    </div>
  );
}
