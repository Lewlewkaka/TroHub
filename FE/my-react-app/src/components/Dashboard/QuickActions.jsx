import React from "react";
import { Link } from "react-router-dom";
import {
  DoorClosed,
  ReceiptText,
  Zap,
  UserPlus,
  FileSpreadsheet,
} from "lucide-react";

const ACTIONS = [
  {
    title: "Thêm phòng",
    desc: "Tạo phòng trọ mới",
    icon: DoorClosed,
    link: "/rooms",
    color: "bg-blue-50 text-blue-600 hover:bg-blue-100 dark:bg-blue-500/10 dark:text-blue-400 dark:ring-1 dark:ring-blue-500/30 dark:hover:bg-blue-500/20 dark:hover:ring-blue-400/70 dark:hover:shadow-lg dark:hover:shadow-blue-500/30",
  },
  {
    title: "Lập hóa đơn",
    desc: "Thu tiền phòng & phí",
    icon: ReceiptText,
    link: "/invoices",
    color: "bg-emerald-50 text-emerald-600 hover:bg-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-400 dark:ring-1 dark:ring-emerald-500/30 dark:hover:bg-emerald-500/20 dark:hover:ring-emerald-400/70 dark:hover:shadow-lg dark:hover:shadow-emerald-500/30",
  },
  {
    title: "Ghi điện nước",
    desc: "Nhập chỉ số công tơ",
    icon: Zap,
    link: "/electricity",
    color: "bg-amber-50 text-amber-600 hover:bg-amber-100 dark:bg-amber-500/10 dark:text-amber-400 dark:ring-1 dark:ring-amber-500/30 dark:hover:bg-amber-500/20 dark:hover:ring-amber-400/70 dark:hover:shadow-lg dark:hover:shadow-amber-500/30",
  },
  {
    title: "Thêm khách thuê",
    desc: "Tạo hồ sơ người ở",
    icon: UserPlus,
    link: "/tenants",
    color: "bg-purple-50 text-purple-600 hover:bg-purple-100 dark:bg-purple-500/10 dark:text-purple-400 dark:ring-1 dark:ring-purple-500/30 dark:hover:bg-purple-500/20 dark:hover:ring-purple-400/70 dark:hover:shadow-lg dark:hover:shadow-purple-500/30",
  },
  {
    title: "Báo cáo thu chi",
    desc: "Xem thống kê chi tiết",
    icon: FileSpreadsheet,
    link: "/payments",
    color: "bg-pink-50 text-pink-600 hover:bg-pink-100 dark:bg-pink-500/10 dark:text-pink-400 dark:ring-1 dark:ring-pink-500/30 dark:hover:bg-pink-500/20 dark:hover:ring-pink-400/70 dark:hover:shadow-lg dark:hover:shadow-pink-500/30",
  },
];

export default function QuickActions() {
  return (
    <div className="rounded-2xl bg-white dark:bg-neutral-900 p-6 shadow-sm border border-gray-100 dark:border-neutral-800 hover:shadow-xl hover:shadow-gray-200/80 dark:hover:shadow-neutral-950/60 transition-all duration-300 ease-out">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">Thao tác nhanh</h2>
          <p className="text-xs text-gray-400 dark:text-gray-500">Các lối tắt thường dùng trong quản lý</p>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        {ACTIONS.map((action) => {
          const Icon = action.icon;
          return (
            <Link
              key={action.title}
              to={action.link}
              className="flex flex-col items-center justify-center text-center p-4 rounded-xl border border-gray-100 dark:border-neutral-800 bg-gray-50/40 dark:bg-neutral-800/20 hover:bg-white dark:hover:bg-neutral-800 hover:border-neutral-200 dark:hover:border-neutral-500/40 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 group"
            >
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-xl transition-all duration-200 mb-2.5 ${action.color}`}
              >
                <Icon className="w-5 h-5 group-hover:scale-110 transition-transform" />
              </div>
              <span className="text-xs font-bold text-gray-800 dark:text-gray-200 group-hover:text-neutral-600 dark:group-hover:text-neutral-100 transition">
                {action.title}
              </span>
              <span className="text-[10px] text-gray-400 dark:text-gray-300 mt-0.5 line-clamp-1">
                {action.desc}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
