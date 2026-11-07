import React, { useState, useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import Sidebar from "./components/layouts/Sidebar";
import Header from "./components/layouts/Header";
import HomeLayout from "./components/layouts/HomeLayout";
import { useUser } from "./context/UserContext";

// ============================================================
// PAGES — PUBLIC
// ============================================================
import HomePage from "./components/pages/HomePage";
import LoginPage from "./components/pages/login_page";
import PricingPage from "./components/pages/Pricing_page";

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
import LandlordTickets from "./components/pages/LandlordTickets";

// ============================================================
// PAGES — ADMIN
// ============================================================
import UserManage from "./components/pages/UserManage";
import AdminUserDetail from "./components/pages/AdminUserDetail";
import PackagesPage from "./components/pages/Packages";
import Tickets from "./components/pages/Tickets";
import SettingsSystem from "./components/pages/SettingSaaS";
import AdminDashboard from "./components/pages/AdminDashboard";
import NotificationPage from "./components/pages/Notify_page";

// ============================================================
// PAGES — TENANT
// ============================================================
import TenantFindRoomPage from "./components/pages/Tenant_FindRoom_page";
import TenantPortal from "./components/pages/TenantPortal";

// ============================================================
// ICONS
// ============================================================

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
        />

        <main className="flex-1 p-6 lg:p-8">
          <Routes>
            {/* ROUTES CHUNG (đã login) */}
            <Route path="profile" element={<UserProfile />} />
            <Route path="dashboard/profile" element={<UserProfile />} />
            <Route path="admin/profile" element={<UserProfile />} />

            {/* ADMIN ROUTES */}
            {isAdmin && (
              <>
                <Route path="admin/dashboard" element={<AdminDashboard />} />
                <Route path="admin/usersmanage" element={<UserManage />} />
                <Route
                  path="admin/usersmanage/:id"
                  element={<AdminUserDetail />}
                />
                <Route path="admin/packages" element={<PackagesPage />} />
                <Route path="admin/tickets" element={<Tickets />} />
                <Route path="admin/tickets/:id" element={<Tickets />} />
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
                <Route path="services" element={<ServicesPage />} />
                <Route path="tickets" element={<LandlordTickets />} />
                <Route path="tickets/:id" element={<LandlordTickets />} />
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
  // Context dùng chung cho Header/Sidebar/HomeHeader
  const { setUser: setContextUser, refreshUser } = useUser();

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
    // Cập nhật Context ngay để Header/Sidebar có tên + role tức thì,
    // sau đó refreshUser() gọi /api/user/me để lấy thêm avatar/houses...
    setContextUser(userData);
    refreshUser();
  };

  const handleLogout = () => {
    setCurrentUser(null);
    // setUser(null) xoá luôn state context + localStorage "trohub_user"
    setContextUser(null);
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
        <Route element={<HomeLayout onLogout={handleLogout} />}>
          <Route path="/" element={<HomePage user={currentUser} />} />
          <Route path="/home" element={<HomePage user={currentUser} />} />
          <Route path="/pricing" element={<PricingPage />} />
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
                <TenantPortal user={currentUser} onLogout={handleLogout} />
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
                <main className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                  <UserProfile />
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
