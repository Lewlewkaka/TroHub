import React, { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Menu, ChevronLeft, ChevronRight, Bell, Sun, Moon, CalendarDays } from "lucide-react";
import { useUser } from "../../context/UserContext";
import api from "../util/api";

export default function Header({ isExpanded, setIsExpanded, setIsMobileOpen }) {
  const { user } = useUser();
  const navigate = useNavigate();
  const location = useLocation();

  const roleLabel =
    user?.role === "SUPER_ADMIN"
      ? "Quản trị viên"
      : user?.role === "LANDLORD"
        ? "Chủ trọ"
        : user?.role === "TENANT"
          ? "Khách thuê"
          : "Thành viên";

  const route =
    user?.role === "SUPER_ADMIN" ? "/admin/listings" : "/notification";

  const [isDarkMode, setIsDarkMode] = useState(() => {
    if (typeof window !== "undefined") {
      const savedTheme = localStorage.getItem("theme");
      if (savedTheme) {
        return savedTheme === "dark";
      }
      return window.matchMedia("(prefers-color-scheme: dark)").matches;
    }
    return false;
  });

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  }, [isDarkMode]);

  const [now, setNow] = useState(() => new Date());
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!user?.id) return;

    api
      .get("/notifications/unread-count")
      .then((res) => setUnreadCount(res?.count || 0))
      .catch((err) => console.error("Lỗi tải số thông báo:", err));
  }, [user?.id, location.pathname]);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const dateText = new Intl.DateTimeFormat("vi-VN", {
    weekday: "long",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(now);

  const timeText = new Intl.DateTimeFormat("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).format(now);

  const toggleDarkMode = () => {
    setIsDarkMode((prev) => !prev);
  };

  return (
    <header className="sticky top-0 z-30 flex h-14 w-full items-center justify-between border-b border-slate-100 bg-white pr-4 pl-1.5 backdrop-blur-md dark:border-neutral-800 dark:bg-neutral-900/80 transition-colors duration-200">
      <div className="flex items-center gap-2">
        
        <button
          type="button"
          onClick={() => {
            if (setIsMobileOpen) setIsMobileOpen((prev) => !prev);
          }}
          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-slate-600 transition hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-neutral-800 lg:hidden"
        >
          <Menu className="h-[18px] w-[18px]" />
        </button>

        
        <button
          type="button"
          onClick={() => setIsExpanded((prev) => !prev)}
          className="hidden h-8 w-8 cursor-pointer items-center justify-center rounded-md text-slate-600 transition hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-neutral-800 lg:flex"
        >
          {isExpanded ? (
            <ChevronLeft className="h-[18px] w-[18px]" />
          ) : (
            <ChevronRight className="h-[18px] w-[18px]" />
          )}
        </button>

        
        <div className="hidden items-center gap-2 rounded-md border border-slate-200 bg-slate-50/80 px-3 h-8 text-xs font-medium text-slate-600 sm:flex dark:border-neutral-800 dark:bg-neutral-800/50 dark:text-slate-300">
          <CalendarDays
            aria-hidden="true"
            className="h-4 w-4 shrink-0 text-slate-600 dark:text-neutral-400"
          />
          <time
            dateTime={now.toISOString()}
            className="whitespace-nowrap tabular-nums"
            aria-label={`Hôm nay là ${dateText}, ${timeText}`}
          >
            <span className="capitalize">{dateText}</span>
            <span aria-hidden="true" className="mx-1.5 text-slate-600 dark:text-neutral-600">
              •
            </span>
            {timeText}
          </time>
        </div>
      </div>

      <div className="flex items-center gap-1 sm:gap-2">
        
        <button
          type="button"
          onClick={() => navigate(route)}
          className="relative flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-slate-600 transition hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-neutral-800"
        >
          <Bell className="h-[18px] w-[18px]" />
          {unreadCount > 0 && (
            <span className="absolute right-1 top-0.5 flex h-[15px] min-w-[15px] items-center justify-center rounded-full bg-[#e06c75] px-1 text-[9px] font-bold leading-none text-white">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </button>

        
        <button
          type="button"
          onClick={toggleDarkMode}
          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-slate-600 transition hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-neutral-800"
        >
          {isDarkMode ? (
            <Sun className="h-[18px] w-[18px]" />
          ) : (
            <Moon className="h-[18px] w-[18px]" />
          )}
        </button>

        <div className="mx-2 h-4 w-px bg-slate-200 dark:bg-slate-700"></div>

        
        <Link
          to={
            user?.role === "SUPER_ADMIN"
              ? "/admin/profile"
              : "/dashboard/profile"
          }
          className="flex items-center gap-2 cursor-pointer hover:opacity-80 transition"
          title="Xem thông tin cá nhân"
        >
          <div className="h-7 w-7 shrink-0 overflow-hidden rounded-full bg-slate-100 ring-1 ring-slate-200/70 dark:bg-slate-800 dark:ring-slate-700/70">
            <img
              src={
                user?.avatar ||
                `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(user?.name || "Admin")}`
              }
              alt="Avatar"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="hidden sm:flex flex-col text-left leading-tight">
            <span className="max-w-[120px] truncate text-[13px] font-semibold text-slate-700 dark:text-slate-200">
              {user?.name || "Người dùng"}
            </span>
            <span className="text-[10px] font-medium text-slate-600 dark:text-slate-400">
              {roleLabel}
            </span>
          </div>
        </Link>
      </div>
    </header>
  );
}
