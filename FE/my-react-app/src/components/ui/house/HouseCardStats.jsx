import React from "react";

export default function HouseCardStats({ roomCount, occupiedRooms, empty }) {
  return (
    <div className="mb-4 grid grid-cols-3 gap-2 rounded-xl border border-gray-100 bg-gray-50 p-3 text-xs dark:border-neutral-800 dark:bg-neutral-800/60">
      <div>
        <span className="block text-[10px] font-medium uppercase tracking-wider text-gray-400">
          Tổng
        </span>
        <b className="text-sm text-gray-900 dark:text-white">
          {roomCount} phòng
        </b>
      </div>
      <div>
        <span className="block text-[10px] font-medium uppercase tracking-wider text-gray-400">
          Đang thuê
        </span>
        <b className="text-sm text-emerald-600 dark:text-emerald-400">
          {occupiedRooms}
        </b>
      </div>
      <div>
        <span className="block text-[10px] font-medium uppercase tracking-wider text-gray-400">
          Còn trống
        </span>
        <b className="text-sm text-amber-600 dark:text-amber-400">{empty}</b>
      </div>
    </div>
  );
}
