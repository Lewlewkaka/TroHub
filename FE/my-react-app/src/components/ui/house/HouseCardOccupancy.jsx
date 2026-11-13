import React from "react";

export default function HouseCardOccupancy({ rate }) {
  return (
    <div className="mb-4">
      <div className="mb-1.5 flex items-center justify-between text-[11px]">
        <span className="font-medium text-gray-500 dark:text-gray-400">
          Tỷ lệ lấp đầy
        </span>
        <b className="text-gray-800 dark:text-gray-200">{rate}%</b>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-neutral-800">
        <div
          className="h-full rounded-full bg-emerald-500 dark:bg-[#98c379] transition-all"
          style={{ width: `${rate}%` }}
        />
      </div>
    </div>
  );
}
