import React from "react";
import { Edit2, Trash2, ArrowRight } from "lucide-react";

export default function HouseCardActions({
  house,
  onEdit,
  onDelete,
  onViewRooms,
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-gray-100 pt-4 dark:border-neutral-800">
      <button
        type="button"
        onClick={() => onViewRooms(house)}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 transition hover:scale-105 dark:text-[#61afef]"
      >
        Xem phòng
        <ArrowRight className="h-3.5 w-3.5" />
      </button>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onEdit(house)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-gray-100 px-3 py-1.5 text-xs font-semibold text-gray-700 transition hover:scale-105 hover:bg-gray-200 dark:bg-neutral-800 dark:text-gray-300 dark:hover:bg-neutral-700"
        >
          <Edit2 className="h-3.5 w-3.5" />
          Sửa
        </button>
        <button
          type="button"
          onClick={() => onDelete(house.id, house.name)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-100 dark:bg-[#e06c75]/10 dark:text-[#e06c75]"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Xóa
        </button>
      </div>
    </div>
  );
}
