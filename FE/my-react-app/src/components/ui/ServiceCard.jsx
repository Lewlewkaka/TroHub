import React from "react";
import { Wrench, Eye, Trash2 } from "lucide-react";
import Badge from "./Badge";

const UNIT_MAP = {
  room: "phòng / tháng",
  person: "người / tháng",
  quantity: "số lượng sử dụng",
};

export default function ServiceCard({
  item,
  onToggleStatus,
  onView,
  onDelete,
}) {
  const IconComponent = item.icon || Wrench;

  return (
    <div
      className={`flex flex-col justify-between rounded-md border p-6 shadow-sm transition-all duration-300 hover:shadow-xl dark:hover:shadow-black/40 ${
        item.isActive
          ? "border-slate-100 bg-white dark:border-neutral-800 dark:bg-neutral-900"
          : "border-slate-200 bg-slate-50/40 opacity-60 dark:border-neutral-800/60 dark:bg-neutral-900/40"
      }`}
    >
      <div>
        
        <div className="mb-3 flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <IconComponent
              className="h-5 w-5 shrink-0 text-neutral-600 dark:text-neutral-400"
              strokeWidth={1.6}
            />
            <div>
              
              <h3 className="text-base font-bold text-slate-900 dark:text-white mt-1.5">
                {item.name}
              </h3>
            </div>
          </div>
        </div>

        
        <p className="mb-4 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-neutral-400">
          {item.description}
        </p>

        
        <div className="mb-4 flex items-center justify-between rounded-md border border-slate-100 bg-slate-50/80 p-3 dark:border-neutral-800 dark:bg-neutral-800/40">
          <span className="text-xs text-slate-600 dark:text-neutral-400">
            Đơn giá:
          </span>
          <div className="text-right">
            <span className="text-base font-extrabold text-neutral-900 dark:text-neutral-300">
              {item.price.toLocaleString("vi-VN")} đ
            </span>
            <span className="ml-1 text-xs text-slate-600 dark:text-neutral-500">
              / {UNIT_MAP[item.unit] || "tháng"}
            </span>
          </div>
        </div>

        <div className="mb-4">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-600 dark:text-neutral-400">
              Tỉ lệ sử dụng
            </span>
            <span className="font-bold text-neutral-900 dark:text-neutral-300">
              {item.usagePercent}%
            </span>
          </div>
          <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-neutral-800">
            <div
              className="h-full rounded-full bg-[#61afef]"
              style={{ width: `${item.usagePercent}%` }}
            />
          </div>
          <p className="mt-1 text-[11px] text-slate-600 dark:text-neutral-500">
            {item.usageCount} landlord đang dùng gói này
          </p>
        </div>
      </div>

      
      <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-3 dark:border-neutral-800">
        <button
          type="button"
          onClick={() => onView && onView(item)}
          className="inline-flex items-center gap-1.5 rounded-md bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-[#61afef]/20 hover:text-[#61afef]/80 cursor-pointer dark:bg-neutral-800 dark:text-neutral-300 dark:hover:bg-[#61afef]/10"
        >
          <Eye className="h-3.5 w-3.5" />
          Chi tiết
        </button>
        <button
          type="button"
          onClick={() => onDelete && onDelete(item.id, item.name)}
          className="inline-flex items-center gap-1.5 rounded-md bg-[#e06c75]/10 px-3 py-1.5 text-xs font-semibold text-[#e06c75] transition hover:bg-[#e06c75]/20 cursor-pointer"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Xóa
        </button>
      </div>
    </div>
  );
}
