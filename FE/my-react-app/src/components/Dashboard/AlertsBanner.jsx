import React from "react";
import { AlertCircle, Calendar, Wrench, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";

const MOCK_NOTIFICATIONS = [
  {
    id: 1,
    title: "2 hóa đơn quá hạn",
    detail: "P.301 & P.103 chưa thanh toán tiền phòng T8",
    icon: AlertCircle,
    iconColor: "bg-red-500/10 text-red-600 dark:text-red-400 ring-1 ring-red-500/20",
    link: "/invoices",
  },
  {
    id: 2,
    title: "1 hợp đồng sắp hết hạn",
    detail: "P.202 (Đặng Thu Thảo) hết hạn sau 7 ngày",
    icon: Calendar,
    iconColor: "bg-amber-500/10 text-amber-600 dark:text-amber-400 ring-1 ring-amber-500/20",
    link: "/contracts",
  },
  {
    id: 3,
    title: "2 phòng cần bảo trì",
    detail: "P.203 sửa vòi nước, P.103 kiểm tra máy lạnh",
    icon: Wrench,
    iconColor: "bg-blue-500/10 text-blue-600 dark:text-blue-400 ring-1 ring-blue-500/20",
    link: "/rooms",
  },
];

export default function AlertsBanner({ items = MOCK_NOTIFICATIONS }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <Link
            key={item.id}
            to={item.link}
            className="flex items-center justify-between p-4 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-800 shadow-sm hover:shadow-md hover:border-gray-200 dark:hover:border-neutral-600 transition-all duration-200 group"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-bold ${item.iconColor}`}
              >
                <Icon className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h4 className="text-xs font-bold text-gray-900 dark:text-gray-100 group-hover:text-neutral-600 dark:group-hover:text-neutral-300 transition truncate">
                  {item.title}
                </h4>
                <p className="text-[11px] text-gray-500 dark:text-gray-400 truncate mt-0.5">
                  {item.detail}
                </p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-gray-400 dark:text-gray-500 group-hover:text-blue-600 dark:group-hover:text-blue-400 group-hover:translate-x-0.5 transition-all shrink-0 ml-2" />
          </Link>
        );
      })}
    </div>
  );
}
