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
    color: "text-blue-500 dark:text-blue-400",
  },
  {
    title: "Lập hóa đơn",
    desc: "Thu tiền phòng & phí",
    icon: ReceiptText,
    link: "/invoices",
    color: "text-emerald-500 dark:text-emerald-400",
  },
  {
    title: "Ghi điện nước",
    desc: "Nhập chỉ số công tơ",
    icon: Zap,
    link: "/electricity",
    color: "text-amber-500 dark:text-amber-400",
  },
  {
    title: "Duyệt khách thuê",
    desc: "Tạo hồ sơ người ở",
    icon: UserPlus,
    link: "/tenants",
    color: "text-purple-500 dark:text-purple-400",
  },
  {
    title: "Yêu cầu và hỗ trợ",
    desc: "Xem thống kê chi tiết",
    icon: FileSpreadsheet,
    link: "/tickets",
    color: "text-pink-500 dark:text-pink-400",
  },
];

export default function QuickActions() {
  return (
    <div className="rounded-md border border-gray-100 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-900 dark:shadow-[0_0_22px_-16px_rgba(255,255,255,0.12)] hover:shadow-xl hover:shadow-gray-200/80 dark:hover:shadow-[0_0_28px_-14px_rgba(255,255,255,0.16)] transition-all duration-300 ease-out">
      <div className="mb-4">
        <h2 className="text-lg font-bold text-gray-900 dark:text-white">
          Thao tác nhanh
        </h2>
        <p className="text-xs text-gray-400 dark:text-gray-500">
          Các lối tắt thường dùng trong quản lý
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        {ACTIONS.map((action) => {
          const Icon = action.icon;
          return (
            <Link
              key={action.title}
              to={action.link}
              className="group flex flex-col items-center justify-center text-center p-4 rounded border border-gray-100 dark:border-neutral-800 bg-gray-50/40 dark:bg-neutral-800/20 hover:bg-white dark:hover:bg-neutral-800 hover:border-neutral-200 dark:hover:border-neutral-500/40 hover:shadow-md dark:hover:shadow-[0_0_16px_-8px_rgba(255,255,255,0.18)] hover:-translate-y-0.5 transition-all duration-200"
            >
              <div
                className={`mb-2.5 transition-all duration-200 ${action.color}`}
              >
                <Icon
                  className="w-6 h-6 group-hover:scale-110 transition-transform"
                  strokeWidth={1.6}
                />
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
