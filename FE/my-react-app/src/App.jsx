import React, { useState, useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  Outlet,
} from "react-router-dom";
import Sidebar from "./components/layouts/Sidebar";
import Header from "./components/layouts/Header";
import HomeHeader from "./components/layouts/HomeHeader";
import HomeLayout from "./components/layouts/HomeLayout";

// ============================================================
// PAGES — PUBLIC
// ============================================================
import HomePage from "./components/pages/HomePage";
import LoginPage from "./components/pages/login_page";

// ============================================================
// PAGES — LANDLORD
// ============================================================
import Dashboard from "./components/pages/dashboard";
import RoomsPage from "./components/pages/Room-manage";
import RoomTypesPage from "./components/pages/RoomTypes_page";
import UserList from "./components/pages/User_list";
import ContractsPage from "./components/pages/Contracts_page";
import InvoicesPage from "./components/pages/Invoices_page";
import MeterReadingsPage from "./components/pages/MeterReadings_page";
import ServicesPage from "./components/pages/Services_page";
import SettingsPage from "./components/pages/Settings_page";
import Room_Info from "./components/pages/Room_info";
import UserProfile from "./components/pages/UserProfile";

// ============================================================
// PAGES — ADMIN
// ============================================================
import UserManage from "./components/pages/UserManage";
import PackagesPage from "./components/pages/Packages";
import Tickets from "./components/pages/Tickets";
import SettingsSystem from "./components/pages/SettingSaaS";
import AdminDashboard from "./components/pages/AdminDashboard";
import NotificationPage from "./components/pages/Notify_page";

// ============================================================
// PAGES — TENANT
// ============================================================
import TenantFindRoomPage from "./components/pages/Tenant_FindRoom_page";

// ============================================================
// ICONS
// ============================================================
import { LogOut, Home, FileText, AlertTriangle } from "lucide-react";

// ============================================================
// TENANT PORTAL — Tạm dùng placeholder
// ============================================================
const TenantPortalPlaceholder = ({ user, onLogout }) => (
  <div className="flex min-h-screen items-center justify-center bg-gradient-to-r from-slate-50 to-neutral-100 dark:from-neutral-950 dark:to-neutral-900 text-gray-800 dark:text-gray-100 p-6 transition-colors duration-200">
    <div className="w-full max-w-lg rounded-3xl bg-white dark:bg-gray-900 p-8 shadow-xl border border-gray-100 dark:border-gray-800 text-center space-y-5">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 mx-auto">
        <Home className="w-8 h-8" />
      </div>
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
          Cổng Thông Tin Người Thuê
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Xin chào <b>{user?.name || "Khách thuê"}</b>!
        </p>
      </div>

      <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-left text-xs space-y-2">
        <div className="flex justify-between font-semibold text-emerald-900 dark:text-emerald-300">
          <span>Hóa đơn tháng này:</span>
          <b className="text-sm">3.067.500 đ</b>
        </div>
        <div className="flex justify-between text-emerald-700 dark:text-emerald-400">
          <span>Trạng thái:</span>
          <b>Đã thanh toán</b>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 text-xs font-semibold">
        <button
          type="button"
          onClick={() => alert("Xem hợp đồng thuê phòng")}
          className="flex items-center justify-center gap-2 p-3 rounded-xl bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 text-gray-700 dark:text-gray-200 transition"
        >
          <FileText className="w-4 h-4" /> Xem hợp đồng
        </button>
        <button
          type="button"
          onClick={() => alert("Gửi yêu cầu báo hỏng / sửa chữa")}
          className="flex items-center justify-center gap-2 p-3 rounded-xl bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 text-gray-700 dark:text-gray-200 transition"
        >
          <AlertTriangle className="w-4 h-4" /> Báo sự cố
        </button>
      </div>

      <div className="pt-4 border-t border-gray-100 dark:border-gray-800 flex justify-between items-center px-2">
        <a
          href="/"
          className="text-xs font-semibold text-neutral-600 hover:text-neutral-900 dark:text-neutral-400"
        >
          ← Về Trang chủ
        </a>
        <button
          type="button"
          onClick={onLogout}
          className="inline-flex items-center gap-2 text-xs font-semibold text-red-600 hover:text-red-700 transition"
        >
          <LogOut className="w-4 h-4" /> Đăng xuất
        </button>
      </div>
    </div>
  </div>
);

// ============================================================
// MAIN LAYOUT — Dùng cho Admin + Landlord
// ============================================================
function MainLayout({ user, onLogout }) {
  const [isExpanded, setIsExpanded] = useState(true);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const isAdmin = user?.role === "SUPER_ADMIN";

  return (
    <div className="min-h-screen bg-white text-slate-800 dark:bg-gradient-to-r dark:from-neutral-900 dark:to-neutral-950 dark:text-gray-100 transition-colors duration-200">
      <Sidebar
        isExpanded={isExpanded}
        isMobileOpen={isMobileOpen}
        setIsMobileOpen={setIsMobileOpen}
        user={user}
        onLogout={onLogout}
      />

      <div
        className={`flex min-h-screen flex-col transition-all duration-300 ease-in-out ${
          isExpanded ? "lg:ml-56" : "lg:ml-14"
        }`}
      >
        <Header
          isExpanded={isExpanded}
          setIsExpanded={setIsExpanded}
          setIsMobileOpen={setIsMobileOpen}
          user={user}
          onLogout={onLogout}
        />

        <main className="flex-1 p-6 lg:p-8">
          <Routes>
            {/* ROUTES CHUNG (đã login) */}
            <Route path="profile" element={<UserProfile user={user} />} />
            <Route
              path="dashboard/profile"
              element={<UserProfile user={user} />}
            />
            <Route path="admin/profile" element={<UserProfile user={user} />} />

            {/* ADMIN ROUTES */}
            {isAdmin && (
              <>
                <Route path="admin/dashboard" element={<AdminDashboard />} />
                <Route path="admin/usersmanage" element={<UserManage />} />
                <Route path="admin/packages" element={<PackagesPage />} />
                <Route path="admin/tickets" element={<Tickets />} />
                <Route path="admin/setting" element={<SettingsSystem />} />
                <Route path="admin/listings" element={<NotificationPage />} />
              </>
            )}

            {/* LANDLORD ROUTES */}
            {!isAdmin && (
              <>
                <Route path="dashboard" element={<Dashboard />} />
                <Route path="rooms" element={<RoomsPage />} />
                <Route path="rooms/:id" element={<Room_Info user={user} />} />
                <Route path="room-types" element={<RoomTypesPage />} />
                <Route path="tenants" element={<UserList />} />
                <Route path="contracts" element={<ContractsPage />} />
                <Route path="invoices" element={<InvoicesPage />} />
                <Route path="payments" element={<InvoicesPage />} />
                <Route
                  path="electricity"
                  element={<MeterReadingsPage initialType="electricity" />}
                />
                <Route
                  path="request"
                  element={<MeterReadingsPage initialType="water" />}
                />
                <Route path="services" element={<ServicesPage />} />
                <Route path="setting" element={<SettingsPage />} />
              </>
            )}

            {/* Fallback khi gõ sai URL bên trong dashboard */}
            <Route
              path="*"
              element={
                <Navigate
                  to={isAdmin ? "/admin/dashboard" : "/dashboard"}
                  replace
                />
              }
            />
          </Routes>
        </main>
      </div>
    </div>
  );
}

// ============================================================
// APP — Root component
// ============================================================
export default function App() {
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem("trohub_user");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const handleLogin = (responseData) => {
    const userData = {
      ...responseData.user,
      access_token: responseData.access_token,
    };
    setCurrentUser(userData);
    localStorage.setItem("trohub_user", JSON.stringify(userData));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem("trohub_user");
  };

  // Đồng bộ dark mode toàn app: đọc từ localStorage và áp dụng class "dark" lên <html>
  useEffect(() => {
    const saved = localStorage.getItem("darkMode");
    const isSavedDark = saved === "true";
    if (isSavedDark) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, []);

  return (
    <Router>
      <Routes>
        {/* ===================================================== */}
        {/* NHÓM 3 (PUBLIC): LOGIN FORM (FULL MÀN HÌNH KHÔNG LAYOUT) */}
        {/* ===================================================== */}
        <Route
          path="/login"
          element={
            !currentUser ? (
              <LoginPage onLogin={handleLogin} />
            ) : (
              <Navigate to="/" replace />
            )
          }
        />

        {/* ===================================================== */}
        {/* NHÓM 1: HOMELAYOUT (CHO GUEST VÀ TENANT)              */}
        {/* Layout Route cha không path bọc <Outlet />             */}
        {/* ===================================================== */}
        <Route
          element={
            <HomeLayout user={currentUser} onLogout={handleLogout} />
          }
        >
          <Route path="/" element={<HomePage user={currentUser} />} />
          <Route path="/home" element={<HomePage user={currentUser} />} />
          <Route
            path="/rooms-public"
            element={
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <TenantFindRoomPage />
              </div>
            }
          />
          <Route
            path="/rooms/:id"
            element={
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <Room_Info user={currentUser} />
              </div>
            }
          />
          <Route
            path="/report"
            element={
              currentUser ? (
                <TenantPortalPlaceholder
                  user={currentUser}
                  onLogout={handleLogout}
                />
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />
          <Route
            path="/profile"
            element={
              !currentUser ? (
                <Navigate to="/login" replace />
              ) : (
                <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                  <UserProfile user={currentUser} />
                </main>
              )
            }
          />
        </Route>

        {/* ===================================================== */}
        {/* NHÓM 2: MAINLAYOUT (CHO LANDLORD VÀ SUPER_ADMIN)       */}
        {/* ===================================================== */}
        <Route
          path="/*"
          element={
            !currentUser ? (
              <Navigate to="/" replace />
            ) : currentUser.role === "LANDLORD" ||
              currentUser.role === "SUPER_ADMIN" ? (
              <MainLayout user={currentUser} onLogout={handleLogout} />
            ) : (
              <Navigate to="/" replace />
            )
          }
        />
      </Routes>
    </Router>
  );
}
