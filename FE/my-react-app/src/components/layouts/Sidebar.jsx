import React from "react";
import { Link, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  DoorClosed,
  ReceiptText,
  Users,
  FileSignature,
  FileSpreadsheet,
  CreditCard,
  Zap,
  Wrench,
  UserCog,
  X,
  LogOut,
  CircleCheck,
  Package,
  ClipboardList,
  Headset,
  Settings,
} from "lucide-react";
import { useUser } from "../../context/UserContext";

const LANDLORD_ITEMS = [
  { path: "/dashboard", label: "Tổng quan", icon: LayoutDashboard },
  { path: "/rooms", label: "Quản lý phòng", icon: DoorClosed },
  { path: "/room-types", label: "Loại phòng", icon: ReceiptText },
  { path: "/tenants", label: "Người thuê", icon: Users },
  { path: "/contracts", label: "Hợp đồng", icon: FileSignature },
  { path: "/invoices", label: "Hóa đơn", icon: FileSpreadsheet },
  { path: "/payments", label: "Thanh toán", icon: CreditCard },
  { path: "/electricity", label: "Chỉ số điện nước", icon: Zap },
  { path: "/request", label: "Yêu cầu và hỗ trợ", icon: CircleCheck },
  { path: "/services", label: "Dịch vụ", icon: Wrench },
  { path: "/setting", label: "Cài đặt", icon: UserCog },
];

const ADMIN_MENU = [
  { path: "/admin/dashboard", label: "Tổng quan", icon: LayoutDashboard },
  { path: "/admin/usersmanage", label: "Quản lý người dùng", icon: Users },
  { path: "/admin/packages", label: "Quản lý gói cước", icon: Package },
  { path: "/admin/listings", label: "Quản lý tin đăng", icon: ClipboardList },
  { path: "/admin/tickets", label: "Yêu cầu và hỗ trợ", icon: Headset },
  { path: "/admin/setting", label: "Cấu hình hệ thống", icon: Settings },
];

export default function Sidebar({
  isExpanded = true,
  isMobileOpen = false,
  setIsMobileOpen,
  onLogout,
}) {
  const { user } = useUser();
  const location = useLocation();
  const MENU_ITEMS = user?.role === "SUPER_ADMIN" ? ADMIN_MENU : LANDLORD_ITEMS;
  const roleLabel =
    user?.role === "SUPER_ADMIN"
      ? "Quản trị viên"
      : user?.role === "LANDLORD"
        ? "Chủ trọ"
        : "Người thuê";

  return (
    <>
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/40 backdrop-blur-sm lg:hidden transition-opacity"
          onClick={() => setIsMobileOpen && setIsMobileOpen(false)}
        />
      )}

      <aside
        // Thu hẹp sidebar từ w-64 xuống w-56
        className={`fixed inset-y-0 left-0 z-50 flex h-dvh flex-col bg-white border-r border-slate-100 dark:bg-neutral-900 dark:border-neutral-800 transition-all duration-300 ease-in-out
          ${isMobileOpen ? "translate-x-0 w-56 shadow-2xl" : "-translate-x-full lg:translate-x-0"}
          ${isExpanded ? "lg:w-56" : "lg:w-16"} 
        `}
      >
        {/* Header Logo - Đồng bộ h-14 với Header ngang */}
        <div
          className={`flex h-14 items-center border-b border-slate-100 dark:border-neutral-800 transition-all ${
            isExpanded || isMobileOpen
              ? "justify-between px-4"
              : "justify-center px-0"
          }`}
        >
          <Link
            to="/"
            className="flex items-center gap-2.5 group cursor-pointer"
            title="Về Trang chủ"
          >
            <div className="w-8 h-8 rounded-lg bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center shadow-xs group-hover:scale-105 transition duration-200 overflow-hidden p-0.5">
              <img
                src="/LastLogo.png"
                alt="Trọ Hub Logo"
                className="h-full w-full object-contain"
              />
            </div>
            {(isExpanded || isMobileOpen) && (
              <div className="flex flex-col">
                <span className="text-[17px] font-bold tracking-tight text-neutral-950 dark:text-white flex items-center gap-0.5 leading-none">
                  Trọ Hub
                </span>
                <span className="text-[9px] uppercase font-semibold tracking-wider text-neutral-400 dark:text-neutral-400 leading-none mt-1">
                  Hệ thống quản lý
                </span>
              </div>
            )}
          </Link>
          <button
            onClick={() => setIsMobileOpen && setIsMobileOpen(false)}
            className="flex h-7 w-7 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 dark:hover:bg-neutral-800 lg:hidden"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Menu Navigation - Giảm padding */}
        <nav className="flex-1 space-y-0.5 px-2.5 py-3 overflow-y-auto scrollbar-hide">
          {MENU_ITEMS.map((item) => {
            const isActive =
              location.pathname === item.path ||
              (item.path !== "/dashboard" &&
                location.pathname.startsWith(item.path + "/"));
            const IconComponent = item.icon;

            // Xóa gradient cồng kềnh, dùng màu sắc Minimalist cho Active
            const linkStyle = isActive
              ? "bg-slate-100/80 dark:bg-neutral-800/80 text-slate-900 dark:text-white font-semibold"
              : "text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-neutral-800/50 hover:text-slate-800 dark:hover:text-slate-200";

            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setIsMobileOpen && setIsMobileOpen(false)}
                // Đổi py-2.5 xuống py-1.5, size text cố định 13px
                className={`flex items-center justify-between px-3 py-2 rounded-lg text-[13px] transition-colors duration-150 group ${linkStyle}`}
                title={!isExpanded && !isMobileOpen ? item.label : undefined}
              >
                <div className="flex items-center gap-3">
                  {/* Icon thu nhỏ xuống 16px-18px */}
                  <IconComponent
                    className={`w-[18px] h-[18px] shrink-0 ${isActive ? "text-slate-900 dark:text-white" : "text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300"}`}
                  />
                  {(isExpanded || isMobileOpen) && (
                    <span className="truncate">{item.label}</span>
                  )}
                </div>
              </Link>
            );
          })}
        </nav>

        {/* Footer User Profile */}
        <div className="p-2.5 border-t border-slate-100 dark:border-neutral-800">
          <div className="flex items-center justify-between p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-neutral-800/50 transition">
            <Link
              to={
                user?.role === "SUPER_ADMIN"
                  ? "/admin/profile"
                  : "/dashboard/profile"
              }
              onClick={() => setIsMobileOpen && setIsMobileOpen(false)}
              className="flex items-center gap-2.5 min-w-0 flex-1 hover:opacity-80 transition cursor-pointer"
              title="Xem thông tin cá nhân"
            >
              <img
                src={
                  user?.avatar ||
                  `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(user?.name || "SUPER_ADMIN")}`
                }
                alt="Avatar"
                className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 shrink-0"
              />
              {(isExpanded || isMobileOpen) && (
                <div className="flex flex-col min-w-0">
                  <span className="text-[13px] font-semibold text-slate-700 dark:text-slate-200 truncate">
                    {user?.name || "Người Dùng"}
                  </span>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">
                    {roleLabel}
                  </span>
                </div>
              )}
            </Link>

            {(isExpanded || isMobileOpen) && (
              <button
                type="button"
                onClick={onLogout}
                className="p-1.5 text-slate-400 hover:text-red-800 dark:hover:text-slate-200 transition cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}
