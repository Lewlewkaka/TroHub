import React from "react";
import { useNavigate } from "react-router-dom";
import { ShieldCheck, Headphones, PackageSearch, Settings, FileText } from "lucide-react";

const ACTIONS = [
  {
    title: "Duyệt Landlord",
    desc: "Xác minh tài khoản",
    icon: ShieldCheck,
    link: "/admin/usersmanage",
    color: "bg-amber-500/10 text-amber-600 dark:text-amber-400 dark:ring-1 dark:ring-amber-500/30 dark:group-hover:ring-amber-400/70",
  },
  {
    title: "Xem Ticket",
    desc: "Hỗ trợ người dùng",
    icon: Headphones,
    link: "/admin/tickets",
    color: "bg-blue-500/10 text-blue-600 dark:text-blue-400 dark:ring-1 dark:ring-blue-500/30 dark:group-hover:ring-blue-400/70",
  },
  {
    title: "Quản lý Gói",
    desc: "Cấu hình Subscription",
    icon: PackageSearch,
    link: "/admin/packages",
    color: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 dark:ring-1 dark:ring-emerald-500/30 dark:group-hover:ring-emerald-400/70",
  },
  {
    title: "Đăng tin",
    desc: "Xem tin đăng",
    icon: FileText,
    link: "/admin/listings",
    color: "bg-purple-500/10 text-purple-600 dark:text-purple-400 dark:ring-1 dark:ring-purple-500/30 dark:group-hover:ring-purple-400/70",
  },
  {
    title: "Cấu hình",
    desc: "Cài đặt hệ thống",
    icon: Settings,
    link: "/admin/setting",
    color: "bg-slate-500/10 text-slate-600 dark:text-neutral-400 dark:ring-1 dark:ring-neutral-500/30 dark:group-hover:ring-neutral-400/70",
  },
];

export default function AdminQuickActions() {
  const navigate = useNavigate();

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-900 hover:shadow-xl hover:shadow-gray-200/80 dark:hover:shadow-neutral-950/60 transition-all duration-300 ease-out">
      <div className="mb-4">
        <h2 className="text-lg font-bold text-gray-900 dark:text-white">Thao tác quản trị</h2>
        <p className="text-xs text-gray-400 dark:text-gray-500">Lối tắt xử lý nghiệp vụ Admin</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        {ACTIONS.map((action) => {
          const Icon = action.icon;
          return (
            <button
              key={action.title}
              type="button"
              onClick={() => navigate(action.link)}
              className="group flex flex-col items-center justify-center text-center p-4 rounded-xl border border-gray-100 dark:border-neutral-800 bg-gray-50/40 dark:bg-neutral-800/20 hover:bg-white dark:hover:bg-neutral-800 hover:border-neutral-200 dark:hover:border-neutral-500/40 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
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
            </button>
          );
        })}
      </div>
    </div>
  );
}