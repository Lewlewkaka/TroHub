import React from "react";
import { useNavigate } from "react-router-dom";
import { ShieldCheck, Headphones, PackageSearch, Settings, FileText } from "lucide-react";

const ACTIONS = [
  {
    title: "Duyệt Landlord",
    desc: "Xác minh tài khoản",
    icon: ShieldCheck,
    link: "/admin/usersmanage",
    color: "text-amber-500 dark:text-amber-400",
  },
  {
    title: "Xem Ticket",
    desc: "Hỗ trợ người dùng",
    icon: Headphones,
    link: "/admin/tickets",
    color: "text-blue-500 dark:text-blue-400",
  },
  {
    title: "Quản lý Gói",
    desc: "Cấu hình Subscription",
    icon: PackageSearch,
    link: "/admin/packages",
    color: "text-emerald-500 dark:text-emerald-400",
  },
  {
    title: "Đăng tin",
    desc: "Xem tin đăng",
    icon: FileText,
    link: "/admin/listings",
    color: "text-purple-500 dark:text-purple-400",
  },
  {
    title: "Cấu hình",
    desc: "Cài đặt hệ thống",
    icon: Settings,
    link: "/admin/setting",
    color: "text-slate-500 dark:text-neutral-400",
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
                className={`mb-2.5 transition-all duration-200 ${action.color}`}
              >
                <Icon className="w-6 h-6 group-hover:scale-110 transition-transform" strokeWidth={1.6} />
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