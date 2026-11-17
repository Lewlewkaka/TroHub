import React from "react";
import { Bell, CheckCheck, Mail, PieChart } from "lucide-react";
import { SCOPE_OPTIONS, getTypeInfo } from "./notifyData";

export default function NotifyStats({ notifications }) {
  const total = notifications.length;
  const unread = notifications.filter((item) => !item.isRead).length;
  const read = total - unread;
  const readPercent = total === 0 ? 0 : Math.round((read * 100) / total);

  const cards = [
    {
      label: "Tổng thông báo",
      value: total,
      hint: "Trong hộp thư",
      icon: Bell,
      iconClass: "text-neutral-500 dark:text-neutral-400",
    },
    {
      label: "Chưa đọc",
      value: unread,
      hint: "Cần theo dõi",
      icon: Mail,
      iconClass: "text-[#9a6700] dark:text-[#e5c07b]",
    },
    {
      label: "Đã đọc",
      value: read,
      hint: "Đã xem",
      icon: CheckCheck,
      iconClass: "text-[#2f7d32] dark:text-[#98c379]",
    },
    {
      label: "Tỷ lệ đã đọc",
      value: `${readPercent}%`,
      hint: "Trên tổng số thông báo",
      icon: PieChart,
      iconClass: "text-[#2b6cb0] dark:text-[#61afef]",
    },
  ];

  return (
    <>
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.label}
              className="rounded-md border border-neutral-100 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
                  {card.label}
                </p>
                <Icon className={`h-4 w-4 shrink-0 ${card.iconClass}`} />
              </div>
              <p className="mt-2 text-2xl font-bold text-neutral-900 dark:text-white">
                {card.value}
              </p>
              <p className="mt-0.5 text-[11px] text-neutral-600 dark:text-neutral-400">
                {card.hint}
              </p>
            </div>
          );
        })}
      </div>

      <div className="rounded-md border border-neutral-100 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-neutral-800 dark:text-neutral-200">
            Cơ cấu theo loại
          </h2>
          <span className="text-[11px] text-neutral-600 dark:text-neutral-400">
            {total} thông báo
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {SCOPE_OPTIONS.map((option) => {
            const info = getTypeInfo(option.value);
            const Icon = info.icon;
            const count = notifications.filter(
              (item) => item.type === option.value,
            ).length;
            const percent =
              total === 0 ? 0 : Math.round((count * 100) / total);

            return (
              <div key={option.value}>
                <div className="flex items-center justify-between gap-2">
                  <span className="flex min-w-0 items-center gap-1.5 text-xs text-neutral-700 dark:text-neutral-300">
                    <Icon className={`h-3.5 w-3.5 shrink-0 ${info.color}`} />
                    <span className="truncate">{info.label}</span>
                  </span>
                  <span className="text-xs font-semibold text-neutral-800 dark:text-neutral-200">
                    {count}
                  </span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-neutral-100 dark:bg-neutral-800">
                  <div
                    className={`h-full rounded-full ${info.bar}`}
                    style={{ width: `${percent}%` }}
                  />
                </div>
                <p className="mt-1 text-[10px] text-neutral-600 dark:text-neutral-400">
                  {percent}% tổng số
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}
