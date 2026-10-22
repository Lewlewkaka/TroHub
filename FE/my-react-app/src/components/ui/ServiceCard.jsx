import React from "react";
import { Wrench, Edit2, Trash2 } from "lucide-react";
import Badge from "./Badge";

const UNIT_MAP = {
  room: "phòng / tháng",
  person: "người / tháng",
  quantity: "số lượng sử dụng",
};

export default function ServiceCard({
  item,
  onToggleStatus,
  onEdit,
  onDelete,
}) {
  const IconComponent = item.icon || Wrench;

  return (
    <div
      className={`flex flex-col justify-between rounded-2xl border p-6 shadow-sm transition-all duration-300 hover:shadow-xl dark:hover:shadow-black/40 ${
        item.isActive
          ? "border-slate-100 bg-white dark:border-neutral-800 dark:bg-neutral-900"
          : "border-slate-200 bg-slate-50/40 opacity-60 dark:border-neutral-800/60 dark:bg-neutral-900/40"
      }`}
    >
      <div>
        {/* Header của Card: Icon + Tên & Trạng thái */}
        <div className="mb-3 flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-neutral-500/10 text-neutral-600 dark:text-neutral-400 ring-1 ring-neutral-500/20">
              <IconComponent className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {item.name}
              </h3>
              <span className="text-[11px] text-slate-400 dark:text-neutral-500">
                {item.appliedRooms} phòng đang dùng
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onToggleStatus && onToggleStatus(item.id)}
            className="cursor-pointer"
          >
            <Badge variant={item.isActive ? "success" : "neutral"} dot size="xs">
              {item.isActive ? "Hoạt động" : "Tạm dừng"}
            </Badge>
          </button>
        </div>

        {/* Mô tả dịch vụ */}
        <p className="mb-4 line-clamp-2 text-xs leading-relaxed text-slate-500 dark:text-neutral-400">
          {item.description}
        </p>

        {/* Khối đơn giá */}
        <div className="mb-4 flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/80 p-3 dark:border-neutral-800 dark:bg-neutral-800/40">
          <span className="text-xs text-slate-500 dark:text-neutral-400">
            Đơn giá:
          </span>
          <div className="text-right">
            <span className="text-base font-extrabold text-neutral-900 dark:text-neutral-300">
              {item.price.toLocaleString("vi-VN")} đ
            </span>
            <span className="ml-1 text-xs text-slate-400 dark:text-neutral-500">
              / {UNIT_MAP[item.unit] || "tháng"}
            </span>
          </div>
        </div>
      </div>

      {/* Nút hành động Sửa / Xóa */}
      <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-3 dark:border-neutral-800">
        <button
          type="button"
          onClick={() => onEdit && onEdit(item)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-blue-50 hover:text-blue-600 cursor-pointer dark:bg-neutral-800 dark:text-neutral-300 dark:hover:bg-blue-500/10 dark:hover:text-blue-400"
        >
          <Edit2 className="h-3.5 w-3.5" />
          Sửa
        </button>
        <button
          type="button"
          onClick={() => onDelete && onDelete(item.id, item.name)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-100 cursor-pointer dark:bg-rose-500/10 dark:text-rose-400 dark:hover:bg-rose-500/20"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Xóa
        </button>
      </div>
    </div>
  );
}