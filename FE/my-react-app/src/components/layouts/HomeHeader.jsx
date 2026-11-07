import React, { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Menu,
  X,
  LogIn,
  UserPlus,
  LogOut,
  LayoutDashboard,
  User,
  ChevronDown,
} from "lucide-react";
import { useUser } from "../../context/UserContext";

const NAV_MENUS = {
  GUEST: [
    { path: "#home", label: "Trang chủ", isHash: true },
    { path: "#about", label: "Giới thiệu", isHash: true },
    { path: "#features", label: "Tính năng", isHash: true },
    { path: "#benefits", label: "Lợi ích", isHash: true },
    { path: "#faq", label: "Hỏi đáp", isHash: true },
  ],
  TENANT: [
    { path: "#home", label: "Trang chủ", isHash: true },
    { path: "#about", label: "Giới thiệu", isHash: true },
    { path: "#features", label: "Tính năng", isHash: true },
    { path: "#benefits", label: "Lợi ích", isHash: true },
    { path: "#faq", label: "Hỏi đáp", isHash: true },
    { path: "/rooms-public", label: "Tìm phòng" },
    { path: "/report", label: "Quản lý và hỗ trợ" },
  ],
  SUPER_ADMIN: [
    { path: "#home", label: "Trang chủ", isHash: true },
    { path: "#about", label: "Giới thiệu", isHash: true },
    { path: "#features", label: "Tính năng", isHash: true },
    { path: "#benefits", label: "Lợi ích", isHash: true },
    { path: "#faq", label: "Hỏi đáp", isHash: true },
    { path: "/admin/dashboard", label: "Quản lý", isManage: true },
  ],
  LANDLORD: [
    { path: "#home", label: "Trang chủ", isHash: true },
    { path: "#about", label: "Giới thiệu", isHash: true },
    { path: "#features", label: "Tính năng", isHash: true },
    { path: "#benefits", label: "Lợi ích", isHash: true },
    { path: "#faq", label: "Hỏi đáp", isHash: true },
    { path: "/dashboard", label: "Quản lý", isManage: true },
  ],
};

const ROLE_LABELS = {
  SUPER_ADMIN: "Quản trị viên",
  LANDLORD: "Chủ trọ",
  TENANT: "Khách thuê",
  GUEST: "Khách",
};

function UserDropdown({ user, onLogout }) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Đóng dropdown khi click ra ngoài
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const roleName = ROLE_LABELS[user?.role] || "Thành viên";
  const avatarUrl =
    user?.avatar ||
    `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(
      user?.name || "User",
    )}`;

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Nút trigger dropdown - chiều cao gọn ~34px */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex items-center gap-2 pl-1 pr-2.5 py-1 rounded-full border border-neutral-200/90 hover:border-neutral-300 hover:bg-neutral-50/80 active:scale-[0.98] transition cursor-pointer bg-white shadow-xs group"
        aria-expanded={isOpen}
      >
        <img
          src={avatarUrl}
          alt={user?.name || "Avatar"}
          className="w-7 h-7 rounded-full object-cover ring-1 ring-neutral-200 bg-neutral-100"
        />
        <div className="flex flex-col text-left">
          <span className="text-xs sm:text-[13px] font-semibold text-neutral-800 max-w-[120px] truncate leading-tight group-hover:text-neutral-950">
            {user?.name || "Tài khoản"}
          </span>
          <span className="text-[9px] text-neutral-400 font-medium leading-none mt-0.5">
            {roleName}
          </span>
        </div>
        <ChevronDown
          className={`w-3.5 h-3.5 text-neutral-400 group-hover:text-neutral-600 transition-transform duration-200 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {/* Dropdown Menu xổ xuống */}
      {isOpen && (
        <div className="absolute right-0 mt-1.5 w-56 rounded-xl bg-white border border-neutral-100 shadow-xl shadow-neutral-900/10 py-1 z-50 animate-in fade-in zoom-in-95 duration-150">
          {/* Header trong popup */}
          <div className="px-3.5 py-2.5 border-b border-neutral-100">
            <p className="text-xs sm:text-sm font-semibold text-neutral-900 truncate">
              {user?.name}
            </p>
            {user?.email && (
              <p className="text-[11px] text-neutral-400 truncate mt-0.5">
                {user.email}
              </p>
            )}
            <span className="inline-block mt-1 px-1.5 py-0.5 text-[9px] font-semibold tracking-wide rounded-md bg-neutral-100 text-neutral-700">
              {roleName}
            </span>
          </div>

          {/* Danh sách Options */}
          <div className="py-1">
            <Link
              to="/profile"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-medium text-neutral-700 hover:bg-neutral-50 hover:text-neutral-950 transition"
            >
              <User className="w-3.5 h-3.5 text-neutral-500" />
              <span>Thông tin cá nhân</span>
            </Link>
          </div>

          <div className="border-t border-neutral-100 pt-1">
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                onLogout();
              }}
              className="w-full flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-medium text-red-600 hover:bg-red-50 hover:text-red-700 transition text-left cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Đăng xuất</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function HomeHeader({ onLogout = () => {} }) {
  const { user } = useUser();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const role = user?.role || "GUEST";
  const menuItems = NAV_MENUS[role] || NAV_MENUS.GUEST;

  const toggleMobileMenu = () => setMobileMenuOpen((p) => !p);
  const closeMobileMenu = () => setMobileMenuOpen(false);

  // Xử lý click — hash thì scroll, route thì navigate
  const handleNavClick = (item) => {
    closeMobileMenu();
    if (item.isHash) {
      const id = item.path.replace("#", "");
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
      } else {
        // Nếu đang ở route khác, về "/" rồi scroll
        navigate("/");
        setTimeout(() => {
          document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
        }, 100);
      }
    }
  };

  // Render link trong menu
  const renderNavItem = (item, className) => {
    if (item.isHash) {
      return (
        <a
          key={item.path}
          href={item.path}
          onClick={(e) => {
            e.preventDefault();
            handleNavClick(item);
          }}
          className={className}
        >
          {item.label}
        </a>
      );
    }
    return (
      <Link
        key={item.path}
        to={item.path}
        onClick={closeMobileMenu}
        className={className}
      >
        {item.label}
      </Link>
    );
  };

  return (
    <header className="sticky top-0 z-50 h-14 w-full bg-white/95 backdrop-blur-md border-b border-neutral-200 transition-all flex items-center">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="flex items-center justify-between h-14">
          {/* LOGO — ĐỒNG BỘ H-8 NHƯ HEADER VÀ SIDEBAR */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-lg bg-neutral-100 flex items-center justify-center shadow-xs group-hover:scale-105 transition duration-200 overflow-hidden">
              <img
                src="/LastLogo.png"
                alt="Logo"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="flex flex-col">
              <span className="text-[17px] font-bold tracking-tight text-neutral-950 flex items-center gap-0.5 leading-none">
                Trọ<span className="text-neutral-950">Hub</span>
              </span>
              <span className="text-[9px] uppercase font-semibold tracking-wider text-neutral-400 leading-none mt-0.5">
                Quản lý & Tìm phòng
              </span>
            </div>
          </Link>

          {/* DESKTOP NAV — TỰ ĐỘNG THEO ROLE */}
          <nav className="hidden md:flex items-center gap-1">
            {menuItems.map((item) => {
              if (item.isManage) {
                // Nút "Quản lý" — nổi bật gọn gàng
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className="ml-1 px-3 py-1.5 text-xs sm:text-sm font-semibold text-neutral-600 hover:bg-neutral-100 active:scale-95 rounded-lg shadow-xs transition flex items-center gap-1.5"
                  >
                    <LayoutDashboard className="w-3.5 h-3.5" />
                    {item.label}
                  </Link>
                );
              }
              return renderNavItem(
                item,
                "px-2.5 py-1.5 text-xs sm:text-sm font-medium text-neutral-600 hover:text-neutral-950 hover:bg-neutral-100 rounded-lg transition",
              );
            })}
          </nav>

          {/* DESKTOP AUTH — DROPDOWN HOẶC ĐĂNG NHẬP / ĐĂNG KÝ */}
          <div className="hidden md:flex items-center gap-2">
            {user ? (
              <UserDropdown user={user} onLogout={onLogout} />
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-3 py-1.5 text-xs sm:text-sm font-semibold text-neutral-700 hover:text-neutral-950 hover:bg-neutral-100 rounded-lg transition flex items-center gap-1.5"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Đăng nhập</span>
                </Link>
                <Link
                  to="/login"
                  className="px-3 py-1.5 text-xs sm:text-sm font-semibold text-white bg-neutral-900 hover:bg-neutral-800 active:scale-95 shadow-xs rounded-lg transition flex items-center gap-1.5"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Đăng ký miễn phí</span>
                </Link>
              </>
            )}
          </div>

          {/* MOBILE HAMBURGER */}
          <div className="md:hidden flex items-center">
            <button
              type="button"
              onClick={toggleMobileMenu}
              className="p-1.5 rounded-lg text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 focus:outline-none"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* MOBILE DRAWER */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed top-14 left-0 w-full border-t border-neutral-200 bg-white px-4 pt-3 pb-6 space-y-2 shadow-lg animate-fadeIn">
          {/* Card profile trên mobile nếu đã đăng nhập */}
          {user && (
            <div className="p-2.5 mb-2 rounded-xl bg-neutral-50 border border-neutral-200 flex items-center gap-2.5">
              <img
                src={
                  user?.avatar ||
                  `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(
                    user?.name || "User",
                  )}`
                }
                alt="Avatar"
                className="w-8 h-8 rounded-full object-cover ring-1 ring-neutral-200 bg-white"
              />
              <div className="flex flex-col min-w-0">
                <span className="text-xs sm:text-sm font-semibold text-neutral-900 truncate">
                  {user.name}
                </span>
                <span className="text-[10px] text-neutral-500">
                  {ROLE_LABELS[user.role] || "Thành viên"}
                </span>
              </div>
            </div>
          )}

          {menuItems.map((item) => {
            if (item.isManage) {
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={closeMobileMenu}
                  className="block px-3 py-2 rounded-lg text-sm font-semibold text-white bg-neutral-900 items-center gap-2"
                >
                  <LayoutDashboard className="w-4 h-4 inline-block mr-2" />
                  {item.label}
                </Link>
              );
            }
            return renderNavItem(
              item,
              "block px-3 py-2 rounded-lg text-sm font-medium text-neutral-700 hover:bg-neutral-100 hover:text-neutral-950",
            );
          })}

          <div className="pt-3 border-t border-neutral-200 flex flex-col gap-2">
            {user ? (
              <>
                <Link
                  to="/profile"
                  onClick={closeMobileMenu}
                  className="w-full px-3 py-2 text-sm font-semibold text-neutral-700 bg-neutral-100 hover:bg-neutral-200 rounded-lg transition flex items-center gap-2"
                >
                  <User className="w-4 h-4 text-neutral-500" />
                  <span>Thông tin cá nhân</span>
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    onLogout();
                    closeMobileMenu();
                  }}
                  className="w-full text-center px-3 py-2 text-sm font-semibold text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition flex items-center justify-center gap-2"
                >
                  <LogOut className="w-4 h-4" /> Đăng xuất
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={closeMobileMenu}
                  className="w-full text-center px-3 py-2 text-sm font-semibold text-neutral-700 bg-neutral-100 hover:bg-neutral-200 rounded-lg transition flex items-center justify-center gap-2"
                >
                  <LogIn className="w-4 h-4" /> Đăng nhập
                </Link>
                <Link
                  to="/login"
                  onClick={closeMobileMenu}
                  className="w-full text-center px-3 py-2 text-sm font-semibold text-white bg-neutral-900 hover:bg-neutral-800 rounded-lg transition shadow-sm flex items-center justify-center gap-2"
                >
                  <UserPlus className="w-4 h-4" /> Đăng ký tài khoản
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
