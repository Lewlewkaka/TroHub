import React from "react";
import { AlertCircle, Calendar, Wrench, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";

// Đồng bộ bảng màu với AdminAlertsBanner
const COLOR_STYLES = {
  amber: {
    wrapper:
      "bg-amber-500/10 border-amber-500/20 dark:bg-amber-500/10 dark:border-amber-500/20",
    icon: "bg-amber-500/20 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400 ring-amber-500/30",
    title: "text-slate-900 dark:text-white",
    desc: "text-amber-700/80 dark:text-amber-300/80",
  },
  rose: {
    wrapper:
      "bg-rose-500/10 border-rose-500/20 dark:bg-rose-500/10 dark:border-rose-500/20",
    icon: "bg-rose-500/20 text-rose-600 dark:bg-rose-500/20 dark:text-rose-400 ring-rose-500/30",
    title: "text-slate-900 dark:text-white",
    desc: "text-rose-700/80 dark:text-rose-300/80",
  },
  blue: {
    wrapper:
      "bg-blue-500/10 border-blue-500/20 dark:bg-blue-500/10 dark:border-blue-500/20",
    icon: "bg-blue-500/20 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400 ring-blue-500/30",
    title: "text-slate-900 dark:text-white",
    desc: "text-blue-700/80 dark:text-blue-300/80",
  },
};

const MOCK_NOTIFICATIONS = [
  {
    id: 1,
    title: "2 hóa đơn quá hạn",
    detail: "P.301 & P.103 chưa thanh toán tiền phòng T8",
    icon: AlertCircle,
    color: "rose",
    link: "/invoices",
  },
  {
    id: 2,
    title: "1 hợp đồng sắp hết hạn",
    detail: "P.202 (Đặng Thu Thảo) hết hạn sau 7 ngày",
    icon: Calendar,
    color: "amber",
    link: "/contracts",
  },
  {
    id: 3,
    title: "2 phòng cần bảo trì",
    detail: "P.203 sửa vòi nước, P.103 kiểm tra máy lạnh",
    icon: Wrench,
    color: "blue",
    link: "/rooms",
  },
];

export default function AlertsBanner({ items = MOCK_NOTIFICATIONS }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {items.map((item) => {
        const Icon = item.icon;
        const styles = COLOR_STYLES[item.color] || COLOR_STYLES.blue;
        return (
          <Link
            key={item.id}
            to={item.link}
            className={`flex items-center gap-4 p-4 rounded-2xl border transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md cursor-pointer group ${styles.wrapper}`}
          >
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl shadow-sm ring-1 transition-transform group-hover:scale-110 ${styles.icon}`}
            >
              <Icon className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <h4 className={`text-sm font-bold truncate ${styles.title}`}>
                {item.title}
              </h4>
              <p className={`text-xs font-medium mt-0.5 truncate ${styles.desc}`}>
                {item.detail}
              </p>
            </div>
            <ChevronRight className="h-4 w-4 shrink-0 text-slate-400 dark:text-neutral-500 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        );
      })}
    </div>
  );
}
