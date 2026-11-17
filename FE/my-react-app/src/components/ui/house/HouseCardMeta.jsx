import React from "react";
import { CalendarDays } from "lucide-react";

export default function HouseCardMeta({ createdAt, updatedAt }) {
  return (
    <div className="mb-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-gray-600 dark:text-gray-400">
      <CalendarDays className="h-3.5 w-3.5" />
      <span>Tạo ngày {createdAt}</span>
      {updatedAt && (
        <>
          <span className="text-gray-600 dark:text-neutral-600">·</span>
          <span>Cập nhật {updatedAt}</span>
        </>
      )}
    </div>
  );
}
