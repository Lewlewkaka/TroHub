import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Menu, ChevronLeft, ChevronRight, Bell, Sun, Moon } from "lucide-react";
import SearchBar from "../ui/SearchBar";
import { useUser } from "../../context/UserContext";

export default function Header({ isExpanded, setIsExpanded, setIsMobileOpen }) {
  const { user } = useUser();
  const navigate = useNavigate(); // 👈 Đã sửa thành navigate

  // Nhãn vai trò hiển thị cạnh tên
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

  const toggleDarkMode = () => {
    setIsDarkMode((prev) => !prev);
  };

  return (
    <header className="sticky top-0 z-30 flex h-14 w-full items-center justify-between border-b border-slate-100 bg-white pr-4 pl-1.5 backdrop-blur-md dark:border-neutral-800 dark:bg-neutral-900/80 transition-colors duration-200">
      <div className="flex items-center gap-2">
        {/* Nút Mobile */}
        <button
          type="button"
          onClick={() => {
            if (setIsMobileOpen) setIsMobileOpen((prev) => !prev);
          }}
          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-slate-500 transition hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-neutral-800 lg:hidden"
        >
          <Menu className="h-[18px] w-[18px]" />
        </button>

        {/* Nút PC */}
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

        <SearchBar
          className="relative hidden sm:block w-65"
          placeholder="Search..."
        />
      </div>

      <div className="flex items-center gap-1 sm:gap-2">
        {/* Nút Chuông */}
        <button
          type="button"
          onClick={() => navigate(route)} // 👈 Giờ thì đã nhận diện được navigate
          className="relative flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-slate-500 transition hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-neutral-800"
        >
          <Bell className="h-[18px] w-[18px]" />
          <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-red-500 dark:bg-white"></span>
        </button>

        {/* Nút Dark Mode */}
        <button
          type="button"
          onClick={toggleDarkMode}
          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-slate-500 transition hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-neutral-800"
        >
          {isDarkMode ? (
            <Sun className="h-[18px] w-[18px]" />
          ) : (
            <Moon className="h-[18px] w-[18px]" />
          )}
        </button>

        <div className="mx-2 h-4 w-px bg-slate-200 dark:bg-slate-700"></div>

        {/* Avatar */}
        <Link
          to={
            user?.role === "SUPER_ADMIN"
              ? "/admin/profile"
              : "/dashboard/profile"
          }
          className="flex items-center gap-2 cursor-pointer hover:opacity-80 transition"
          title="Xem thông tin cá nhân"
        >
          <img
            src={
              user?.avatar ||
              `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(user?.name || "Admin")}`
            }
            alt="Avatar"
            className="h-7 w-7 rounded-full bg-slate-100 dark:bg-slate-800"
          />
          <div className="hidden sm:flex flex-col text-left leading-tight">
            <span className="max-w-[120px] truncate text-[13px] font-semibold text-slate-700 dark:text-slate-200">
              {user?.name || "Người dùng"}
            </span>
            <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
              {roleLabel}
            </span>
          </div>
        </Link>
      </div>
    </header>
  );
}
