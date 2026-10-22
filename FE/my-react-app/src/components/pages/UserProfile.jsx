import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  User,
  Building2,
  Mail,
  Phone,
  MapPin,
  ShieldCheck,
  CreditCard,
  KeyRound,
  CheckCircle2,
  Home,
  Save,
  QrCode,
  Calendar,
  Lock,
  Smartphone,
  ChevronRight,
  ExternalLink,
  Layers,
  Sparkles,
  AlertCircle,
  Copy,
  Check,
  LayoutDashboard
} from "lucide-react";
import Badge from "../ui/Badge";
import ProgressBar from "../ui/ProgressBar";

export default function UserProfile({ user: propUser }) {
  // Ưu tiên user truyền từ props hoặc từ localStorage
  const savedUser = (() => {
    try {
      const u = localStorage.getItem("trohub_user");
      return u ? JSON.parse(u) : null;
    } catch {
      return null;
    }
  })();

  const activeUser = propUser || savedUser;
  const location = useLocation();
  const isDashboard = location.pathname.startsWith("/dashboard") || location.pathname.startsWith("/admin");
  const isSuperAdmin = activeUser?.role === "SUPER_ADMIN";
  const isLandlordOrAdmin = isSuperAdmin || activeUser?.role === "LANDLORD";
  const dashboardLink = isSuperAdmin ? "/admin/dashboard" : "/dashboard";

  // State active tab
  const [activeTab, setActiveTab] = useState("personal");
  const [isCopied, setIsCopied] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Mock data hồ sơ chủ trọ / người dùng SaaS Trọ Hub
  const [formData, setFormData] = useState({
    name: activeUser?.name || "Lâm Gia Huy",
    email: activeUser?.email || "huy.lam@trohub.vn",
    phone: activeUser?.phone || "0912 345 678",
    cccd: "092002012345",
    cccdDate: "12/04/2022",
    cccdPlace: "Cục Cảnh sát QLHC về TTXH",
    dob: "1998-08-15",
    gender: "Nam",
    address: "Số 123 Đường 3/2, Phường Xuân Khánh, Quận Ninh Kiều, TP. Cần Thơ",
    businessName: "Hệ Thống Nhà Trọ Sinh Viên & Cao Cấp TrọHub",
    taxCode: "8392104928",
    bankName: "MBBank (Ngân hàng Quân Đội)",
    bankAccount: "0912345678",
    bankOwner: "LAM GIA HUY",
    bio: "Chủ sở hữu chuỗi nhà trọ cao cấp & nhà trọ sinh viên TrọHub khu vực TP. Cần Thơ. Đảm bảo phòng sạch đẹp, an ninh vân tay và minh bạch điện nước.",
  });

  // State cho Đổi mật khẩu
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [passwordSuccess, setPasswordSuccess] = useState(false);

  // Danh sách các cơ sở nhà trọ quản lý (Mock data)
  const properties = [
    {
      id: 1,
      name: "TrọHub Chi nhánh 1 - Xuân Khánh",
      address: "Số 123 Đường 3/2, P. Xuân Khánh, Q. Ninh Kiều, TP. Cần Thơ",
      totalRooms: 18,
      occupiedRooms: 18,
      priceRange: "2.2 - 3.2 triệu/tháng",
      status: "full",
      image: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=600&auto=format&fit=crop&q=80",
    },
    {
      id: 2,
      name: "TrọHub Chi nhánh 2 - Hẻm 51 Hồ Bún Xáng",
      address: "Hẻm 51 Đường 3/2, P. Xuân Khánh, Q. Ninh Kiều, TP. Cần Thơ",
      totalRooms: 16,
      occupiedRooms: 15,
      priceRange: "1.8 - 2.5 triệu/tháng",
      status: "available",
      image: "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=600&auto=format&fit=crop&q=80",
    },
    {
      id: 3,
      name: "TrọHub Chi nhánh 3 - KDC Nam Long",
      address: "Đường số 3, KDC Nam Long, P. Hưng Thạnh, Q. Cái Răng, TP. Cần Thơ",
      totalRooms: 14,
      occupiedRooms: 11,
      priceRange: "2.5 - 3.8 triệu/tháng",
      status: "available",
      image: "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=600&auto=format&fit=crop&q=80",
    },
  ];

  // Mock lịch sử đăng nhập thiết bị
  const loginSessions = [
    {
      id: 1,
      device: "Chrome trên Windows 11 (Máy tính này)",
      ip: "113.185.42.102",
      location: "Ninh Kiều, Cần Thơ",
      time: "Đang hoạt động",
      current: true,
    },
    {
      id: 2,
      device: "TrọHub App trên iPhone 15 Pro",
      ip: "14.241.230.15",
      location: "Cần Thơ, Việt Nam",
      time: "2 giờ trước",
      current: false,
    },
    {
      id: 3,
      device: "Safari trên MacBook Air",
      ip: "171.255.67.89",
      location: "Quận 1, TP. Hồ Chí Minh",
      time: "3 ngày trước",
      current: false,
    },
  ];

  const handleCopyBank = () => {
    navigator.clipboard.writeText(formData.bankAccount);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleSaveInfo = (e) => {
    e.preventDefault();
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const handleChangePassword = (e) => {
    e.preventDefault();
    if (!passwordForm.currentPassword || !passwordForm.newPassword) {
      alert("Vui lòng điền đầy đủ mật khẩu!");
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      alert("Mật khẩu mới và xác nhận mật khẩu không khớp!");
      return;
    }
    setPasswordSuccess(true);
    setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
    setTimeout(() => setPasswordSuccess(false), 3500);
  };

  const tabs = [
    { id: "personal", label: "Hồ sơ cá nhân", icon: User },
    { id: "properties", label: "Cơ sở nhà trọ", icon: Building2, count: properties.length },
    { id: "subscription", label: "Gói cước SaaS", icon: Sparkles },
    { id: "security", label: "Bảo mật & Phiên", icon: ShieldCheck },
  ];

  const totalRooms = properties.reduce((acc, p) => acc + p.totalRooms, 0);
  const occupiedRooms = properties.reduce((acc, p) => acc + p.occupiedRooms, 0);
  const occupancyRate = Math.round((occupiedRooms / totalRooms) * 100);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* ── BREADCRUMB & HEADER TITLE ── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-neutral-500 dark:text-neutral-400">
            {isDashboard ? (
              <Link to={dashboardLink} className="hover:text-neutral-900 dark:hover:text-white transition">
                Trang quản trị
              </Link>
            ) : (
              <Link to="/" className="hover:text-neutral-900 dark:hover:text-white transition">
                Trang chủ
              </Link>
            )}
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-neutral-800 dark:text-neutral-200">
              {isDashboard ? "Tài khoản & Cá nhân" : "Thông tin cá nhân"}
            </span>
          </div>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-neutral-950 dark:text-white">
            Hồ sơ cá nhân Trọ Hub
          </h1>
          <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400">
            Quản lý thông tin định danh chủ nhà, chi nhánh vận hành và gói dịch vụ SaaS
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Badge variant="neutral" size="md" dot>
            Đã xác thực CCCD
          </Badge>
          <span className="inline-flex items-center px-3 py-1 rounded-lg text-xs font-semibold bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900 shadow-xs">
            Gói Pro Doanh Nghiệp
          </span>
        </div>
      </div>

      {/* ── PROFILE HERO CARD ── */}
      <div className="overflow-hidden rounded-2xl border border-neutral-200/90 bg-white shadow-xs dark:border-neutral-800 dark:bg-neutral-900 transition-colors">
        {/* Cover Banner (Neutral Dark Gradient with subtle grid) */}
        <div className="relative h-36 sm:h-48 w-full bg-gradient-to-r from-neutral-900 via-neutral-800 to-neutral-950 dark:from-neutral-950 dark:via-neutral-900 dark:to-neutral-950">
          <div className="absolute inset-0 bg-white/5 backdrop-blur-[1px]"></div>
          <div className="absolute top-4 right-4 flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-xs font-medium text-neutral-200 border border-white/15">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              SaaS TrọHub Partner
            </span>
          </div>
        </div>

        {/* Profile Details Bar */}
        <div className="px-6 pb-6 pt-0">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between -mt-16 sm:-mt-20 gap-4">
            <div className="flex flex-col sm:flex-row items-center sm:items-end gap-4 text-center sm:text-left">
              {/* Avatar with Ring */}
              <div className="relative group">
                <div className="h-28 w-28 sm:h-32 sm:w-32 rounded-2xl border-4 border-white bg-neutral-100 shadow-md dark:border-neutral-900 dark:bg-neutral-800 overflow-hidden">
                  <img
                    src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(
                      formData.name
                    )}`}
                    alt={formData.name}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div
                  className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900 shadow ring-2 ring-white dark:ring-neutral-900"
                  title="Tài khoản đã xác thực"
                >
                  <CheckCircle2 className="w-4 h-4" />
                </div>
              </div>

              {/* Names & Contact */}
              <div className="mt-2 sm:mt-0 space-y-1">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <h2 className="text-xl sm:text-2xl font-bold text-neutral-950 dark:text-white">
                    {formData.name}
                  </h2>
                  <span className="rounded-md bg-neutral-100 px-2 py-0.5 text-xs font-semibold text-neutral-800 dark:bg-neutral-800 dark:text-neutral-200">
                    Chủ trọ (Landlord)
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400">
                  {formData.businessName}
                </p>
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 text-xs text-neutral-500 dark:text-neutral-400 pt-1">
                  <span className="flex items-center gap-1">
                    <Mail className="w-3.5 h-3.5 text-neutral-400" />
                    {formData.email}
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5 text-neutral-400" />
                    {formData.phone}
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-neutral-400" />
                    Cần Thơ, VN
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Action Buttons */}
            <div className="flex items-center justify-center sm:justify-end gap-2 pt-3 sm:pt-0">
              {isDashboard ? (
                <Link
                  to={isSuperAdmin ? "/admin/setting" : "/setting"}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-neutral-100 hover:bg-neutral-200 text-neutral-700 dark:bg-neutral-800 dark:hover:bg-neutral-700 dark:text-neutral-200 transition"
                >
                  {isSuperAdmin ? "Cài đặt hệ thống" : "Cài đặt nhà trọ"}
                </Link>
              ) : isLandlordOrAdmin ? (
                <Link
                  to={dashboardLink}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-white transition shadow-xs"
                >
                  <LayoutDashboard className="w-3.5 h-3.5" />
                  Vào trang quản lý
                </Link>
              ) : null}
              <button
                type="button"
                onClick={() => setActiveTab("personal")}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-white shadow-xs transition cursor-pointer"
              >
                Chỉnh sửa hồ sơ
              </button>
            </div>
          </div>

          {/* Quick Metrics Bar */}
          <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3 border-t border-neutral-100 dark:border-neutral-800/80 pt-4">
            <div className="p-3 rounded-xl bg-neutral-50 dark:bg-neutral-800/50 text-center sm:text-left">
              <span className="text-[11px] font-medium text-neutral-500 dark:text-neutral-400 block">
                Cơ sở quản lý
              </span>
              <span className="text-lg font-bold text-neutral-950 dark:text-white">
                {properties.length} Dãy trọ
              </span>
            </div>
            <div className="p-3 rounded-xl bg-neutral-50 dark:bg-neutral-800/50 text-center sm:text-left">
              <span className="text-[11px] font-medium text-neutral-500 dark:text-neutral-400 block">
                Tổng số phòng
              </span>
              <span className="text-lg font-bold text-neutral-950 dark:text-white">
                {totalRooms} Phòng
              </span>
            </div>
            <div className="p-3 rounded-xl bg-neutral-50 dark:bg-neutral-800/50 text-center sm:text-left">
              <span className="text-[11px] font-medium text-neutral-500 dark:text-neutral-400 block">
                Tỉ lệ lấp đầy
              </span>
              <span className="text-lg font-bold text-neutral-950 dark:text-neutral-100">
                {occupancyRate}% ({occupiedRooms}/{totalRooms})
              </span>
            </div>
            <div className="p-3 rounded-xl bg-neutral-50 dark:bg-neutral-800/50 text-center sm:text-left">
              <span className="text-[11px] font-medium text-neutral-500 dark:text-neutral-400 block">
                Thời hạn gói SaaS
              </span>
              <span className="text-lg font-bold text-neutral-900 dark:text-neutral-100">
                Còn 257 ngày
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ── TABS NAVIGATION ── */}
      <div className="flex items-center gap-1.5 p-1.5 bg-neutral-100/90 dark:bg-neutral-900 rounded-2xl border border-neutral-200/80 dark:border-neutral-800 overflow-x-auto scrollbar-hide">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl transition-all duration-200 whitespace-nowrap cursor-pointer ${
                isActive
                  ? "bg-white dark:bg-neutral-800 text-neutral-950 dark:text-white shadow-xs"
                  : "text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white hover:bg-white/60 dark:hover:bg-neutral-800/50"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
              {tab.count !== undefined && (
                <span
                  className={`ml-1 px-1.5 py-0.5 text-[10px] font-bold rounded-full ${
                    isActive
                      ? "bg-neutral-200 text-neutral-900 dark:bg-neutral-700 dark:text-neutral-100"
                      : "bg-neutral-200/80 dark:bg-neutral-700 text-neutral-600 dark:text-neutral-300"
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ── NOTIFICATION TOAST ── */}
      {saveSuccess && (
        <div className="flex items-center justify-between p-4 rounded-xl bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900 shadow-md transition-all">
          <div className="flex items-center gap-2 text-sm font-medium">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 dark:text-emerald-600" />
            <span>Thông tin cá nhân đã được lưu thành công trên hệ thống Trọ Hub!</span>
          </div>
          <button
            onClick={() => setSaveSuccess(false)}
            className="text-xs font-semibold text-neutral-300 dark:text-neutral-600 hover:underline cursor-pointer"
          >
            Đóng
          </button>
        </div>
      )}

      {/* ================= TAB 1: HỒ SƠ CÁ NHÂN ================= */}
      {activeTab === "personal" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Info Form (2 Cột) */}
          <div className="lg:col-span-2 space-y-6">
            <div className="rounded-2xl border border-neutral-200/80 bg-white p-6 shadow-xs dark:border-neutral-800 dark:bg-neutral-900">
              <div className="flex items-center justify-between pb-4 mb-5 border-b border-neutral-100 dark:border-neutral-800">
                <div>
                  <h3 className="text-base font-bold text-neutral-950 dark:text-white">
                    Thông tin định danh chủ nhà
                  </h3>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">
                    Dữ liệu pháp lý dùng cho việc ký kết hợp đồng điện tử và khai báo tạm trú
                  </p>
                </div>
                <Badge variant="neutral" size="sm">Định danh cấp 2</Badge>
              </div>

              <form onSubmit={handleSaveInfo} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5">
                      Họ và tên chủ nhà <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                      className="w-full rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50/60 dark:bg-neutral-800 px-3.5 py-2.5 text-sm text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-900 dark:focus:ring-neutral-100/10 dark:focus:border-neutral-100"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5">
                      Số điện thoại liên hệ <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      required
                      className="w-full rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50/60 dark:bg-neutral-800 px-3.5 py-2.5 text-sm text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-900 dark:focus:ring-neutral-100/10 dark:focus:border-neutral-100"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5">
                      Email thông báo <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      required
                      className="w-full rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50/60 dark:bg-neutral-800 px-3.5 py-2.5 text-sm text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-900 dark:focus:ring-neutral-100/10 dark:focus:border-neutral-100"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5">
                      Số CCCD / CMND <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.cccd}
                      onChange={(e) => setFormData({ ...formData, cccd: e.target.value })}
                      required
                      className="w-full rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50/60 dark:bg-neutral-800 px-3.5 py-2.5 text-sm text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-900 dark:focus:ring-neutral-100/10 dark:focus:border-neutral-100"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5">
                      Ngày cấp CCCD
                    </label>
                    <input
                      type="text"
                      value={formData.cccdDate}
                      onChange={(e) => setFormData({ ...formData, cccdDate: e.target.value })}
                      className="w-full rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50/60 dark:bg-neutral-800 px-3.5 py-2.5 text-sm text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-900 dark:focus:ring-neutral-100/10 dark:focus:border-neutral-100"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5">
                      Ngày sinh
                    </label>
                    <input
                      type="date"
                      value={formData.dob}
                      onChange={(e) => setFormData({ ...formData, dob: e.target.value })}
                      className="w-full rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50/60 dark:bg-neutral-800 px-3.5 py-2.5 text-sm text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-900 dark:focus:ring-neutral-100/10 dark:focus:border-neutral-100"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5">
                      Giới tính
                    </label>
                    <select
                      value={formData.gender}
                      onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                      className="w-full rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50/60 dark:bg-neutral-800 px-3.5 py-2.5 text-sm text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-900 dark:focus:ring-neutral-100/10 dark:focus:border-neutral-100"
                    >
                      <option value="Nam">Nam</option>
                      <option value="Nữ">Nữ</option>
                      <option value="Khác">Khác</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5">
                    Nơi cấp CCCD
                  </label>
                  <input
                    type="text"
                    value={formData.cccdPlace}
                    onChange={(e) => setFormData({ ...formData, cccdPlace: e.target.value })}
                    className="w-full rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50/60 dark:bg-neutral-800 px-3.5 py-2.5 text-sm text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-900 dark:focus:ring-neutral-100/10 dark:focus:border-neutral-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5">
                    Địa chỉ thường trú / Đăng ký kinh doanh
                  </label>
                  <input
                    type="text"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    className="w-full rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50/60 dark:bg-neutral-800 px-3.5 py-2.5 text-sm text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-900 dark:focus:ring-neutral-100/10 dark:focus:border-neutral-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5">
                    Mô tả / Giới thiệu về hệ thống trọ
                  </label>
                  <textarea
                    rows={3}
                    value={formData.bio}
                    onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                    className="w-full rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50/60 dark:bg-neutral-800 px-3.5 py-2.5 text-sm text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-900 dark:focus:ring-neutral-100/10 dark:focus:border-neutral-100"
                  />
                </div>

                <div className="pt-3 flex justify-end">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-xl bg-neutral-900 px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-white transition cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    Lưu thông tin cá nhân
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Right Column (Tài khoản nhận tiền VietQR & Thông tin hỗ trợ) */}
          <div className="space-y-6">
            {/* Card Tài khoản nhận tiền */}
            <div className="rounded-2xl border border-neutral-200/80 bg-white p-6 shadow-xs dark:border-neutral-800 dark:bg-neutral-900">
              <div className="flex items-center justify-between pb-3 mb-4 border-b border-neutral-100 dark:border-neutral-800">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-xl bg-neutral-100 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200">
                    <CreditCard className="w-4 h-4" />
                  </div>
                  <h3 className="text-sm font-bold text-neutral-950 dark:text-white">
                    Tài khoản nhận tiền trọ
                  </h3>
                </div>
                <Badge variant="neutral" size="xs">VietQR Tự động</Badge>
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <span className="text-neutral-500 dark:text-neutral-400 block mb-1">Ngân hàng</span>
                  <p className="font-semibold text-neutral-950 dark:text-white">{formData.bankName}</p>
                </div>

                <div>
                  <span className="text-neutral-500 dark:text-neutral-400 block mb-1">Số tài khoản</span>
                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700">
                    <span className="font-mono font-bold text-neutral-950 dark:text-white text-sm">
                      {formData.bankAccount}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyBank}
                      className="p-1 rounded-md text-neutral-500 hover:text-neutral-950 dark:hover:text-white transition"
                      title="Sao chép"
                    >
                      {isCopied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <span className="text-neutral-500 dark:text-neutral-400 block mb-1">Chủ tài khoản</span>
                  <p className="font-semibold text-neutral-950 dark:text-white uppercase">
                    {formData.bankOwner}
                  </p>
                </div>

                <div className="pt-2">
                  <Link
                    to="/setting"
                    className="flex items-center justify-center gap-1.5 w-full py-2 px-3 rounded-xl border border-neutral-200 hover:border-neutral-300 dark:border-neutral-700 dark:hover:border-neutral-600 text-xs font-semibold text-neutral-700 dark:text-neutral-200 transition"
                  >
                    <QrCode className="w-3.5 h-3.5 text-neutral-700 dark:text-neutral-300" />
                    Cấu hình VietQR hóa đơn
                  </Link>
                </div>
              </div>
            </div>

            {/* Trợ lý & Hỗ trợ kỹ thuật */}
            <div className="rounded-2xl border border-neutral-200/80 bg-neutral-50/80 p-6 shadow-xs dark:border-neutral-800 dark:bg-neutral-900/60">
              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-neutral-900 dark:bg-neutral-800 text-white shrink-0">
                  <Sparkles className="w-5 h-5 text-amber-300" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-neutral-950 dark:text-white">
                    Hỗ trợ chủ trọ 24/7
                  </h4>
                  <p className="mt-1 text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
                    Bạn cần hỗ trợ kết nối cổng thanh toán, xuất file báo cáo thuế hoặc tạo thêm chi nhánh trọ mới?
                  </p>
                  <div className="mt-3 flex items-center gap-2">
                    <a
                      href="tel:19001234"
                      className="inline-flex items-center gap-1 text-xs font-bold text-neutral-900 dark:text-white hover:underline"
                    >
                      <Phone className="w-3 h-3" /> Hotline: 1900 1234
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 2: CƠ SỞ NHÀ TRỌ ================= */}
      {activeTab === "properties" && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h3 className="text-base font-bold text-neutral-950 dark:text-white">
                Danh sách chi nhánh nhà trọ ({properties.length})
              </h3>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                Các cụm phòng đang thuộc quyền quản lý và khai thác của tài khoản này
              </p>
            </div>
            <Link
              to="/rooms"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-white shadow-xs transition"
            >
              <Home className="w-4 h-4" />
              Đi đến Quản lý phòng
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {properties.map((prop) => {
              const rate = Math.round((prop.occupiedRooms / prop.totalRooms) * 100);
              return (
                <div
                  key={prop.id}
                  className="overflow-hidden rounded-2xl border border-neutral-200/80 bg-white shadow-xs hover:shadow-md transition dark:border-neutral-800 dark:bg-neutral-900 flex flex-col"
                >
                  <div className="relative h-44 w-full bg-neutral-100 dark:bg-neutral-800 overflow-hidden">
                    <img
                      src={prop.image}
                      alt={prop.name}
                      className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                    />
                    <div className="absolute top-3 right-3">
                      <Badge
                        variant={rate === 100 ? "danger" : "neutral"}
                        size="xs"
                        dot
                      >
                        {rate === 100 ? "Hết phòng" : `Còn ${prop.totalRooms - prop.occupiedRooms} phòng trống`}
                      </Badge>
                    </div>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div>
                      <h4 className="text-sm sm:text-base font-bold text-neutral-950 dark:text-white line-clamp-1">
                        {prop.name}
                      </h4>
                      <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400 line-clamp-2 flex items-start gap-1">
                        <MapPin className="w-3.5 h-3.5 text-neutral-400 shrink-0 mt-0.5" />
                        {prop.address}
                      </p>
                    </div>

                    <div className="space-y-2 pt-2 border-t border-neutral-100 dark:border-neutral-800">
                      <div className="flex justify-between text-xs">
                        <span className="text-neutral-500 dark:text-neutral-400">Số phòng đang thuê:</span>
                        <span className="font-bold text-neutral-950 dark:text-white">
                          {prop.occupiedRooms}/{prop.totalRooms} phòng ({rate}%)
                        </span>
                      </div>
                      <ProgressBar
                        value={prop.occupiedRooms}
                        max={prop.totalRooms}
                        color={rate === 100 ? "bg-amber-500" : "bg-neutral-900 dark:bg-neutral-100"}
                        height="h-1.5"
                      />
                    </div>

                    <div className="pt-2 flex items-center justify-between">
                      <span className="text-xs font-semibold text-neutral-800 dark:text-neutral-200">
                        {prop.priceRange}
                      </span>
                      <Link
                        to="/rooms"
                        className="inline-flex items-center gap-1 text-xs font-bold text-neutral-700 hover:text-neutral-950 dark:text-neutral-300 dark:hover:text-white transition"
                      >
                        Chi tiết <ChevronRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ================= TAB 3: GÓI CƯỚC SAAS ================= */}
      {activeTab === "subscription" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {/* Current Plan Card */}
            <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs dark:border-neutral-800 dark:bg-neutral-900">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-neutral-100 dark:border-neutral-800">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-bold text-neutral-950 dark:text-white">
                      Gói TrọHub Pro Doanh Nghiệp
                    </h3>
                    <Badge variant="neutral" size="xs">Đang hoạt động</Badge>
                  </div>
                  <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
                    Phù hợp cho chuỗi từ 30 - 100 phòng, tự động hóa toàn diện từ chỉ số điện nước đến hóa đơn
                  </p>
                </div>
                <div className="text-left sm:text-right">
                  <span className="text-2xl font-black text-neutral-950 dark:text-white">
                    399.000 đ
                  </span>
                  <span className="text-xs text-neutral-500 block">/ tháng</span>
                </div>
              </div>

              {/* Usage quotas */}
              <div className="mt-6 space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-700 dark:text-neutral-300">
                  Tài nguyên sử dụng trong chu kỳ
                </h4>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="text-neutral-600 dark:text-neutral-300">Quy mô phòng quản lý:</span>
                    <span className="font-bold text-neutral-950 dark:text-white">48 / 100 phòng (48%)</span>
                  </div>
                  <ProgressBar value={48} max={100} color="bg-neutral-900 dark:bg-neutral-100" height="h-2" />
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="text-neutral-600 dark:text-neutral-300">Dung lượng lưu trữ ảnh hợp đồng & CCCD:</span>
                    <span className="font-bold text-neutral-950 dark:text-white">2.4 GB / 10 GB (24%)</span>
                  </div>
                  <ProgressBar value={2.4} max={10} color="bg-neutral-700 dark:bg-neutral-300" height="h-2" />
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="text-neutral-600 dark:text-neutral-300">Tin nhắn Zalo ZNS / SMS nhắc tiền phòng:</span>
                    <span className="font-bold text-neutral-950 dark:text-white">340 / 1000 tin (34%)</span>
                  </div>
                  <ProgressBar value={340} max={1000} color="bg-neutral-600 dark:bg-neutral-400" height="h-2" />
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-neutral-100 dark:border-neutral-800 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-neutral-500 dark:text-neutral-400">
                  Chu kỳ gia hạn tiếp theo: <b className="text-neutral-900 dark:text-white">28/12/2026</b>
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => alert("Chức năng gia hạn gói đang kết nối cổng thanh toán VNPAY/VietQR.")}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-neutral-900 hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-white transition"
                  >
                    Gia hạn dịch vụ
                  </button>
                  <button
                    type="button"
                    onClick={() => alert("Vui lòng liên hệ hotline 1900 1234 để nâng cấp gói Enterprise không giới hạn.")}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-neutral-700 dark:text-neutral-200 bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-50 transition"
                  >
                    Nâng cấp gói
                  </button>
                </div>
              </div>
            </div>

            {/* Included Features List */}
            <div className="rounded-2xl border border-neutral-200/80 bg-white p-6 shadow-xs dark:border-neutral-800 dark:bg-neutral-900">
              <h4 className="text-sm font-bold text-neutral-950 dark:text-white mb-4">
                Tính năng cao cấp bao gồm trong gói của bạn
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                {[
                  "Không giới hạn số lượng chi nhánh trọ",
                  "Xuất hóa đơn PDF & mã VietQR động chuẩn NAPAS",
                  "Chụp ảnh chỉ số điện nước tự tính hóa đơn",
                  "Quản lý hợp đồng & tự động nhắc hạn kết thúc",
                  "Phân quyền nhân viên / bảo vệ quản lý từng khu",
                  "Báo cáo dòng tiền, doanh thu & nợ tiền trọ chuyên sâu",
                  "Tự động gửi thông báo qua Zalo cho khách thuê",
                  "Hỗ trợ kỹ thuật 24/7 qua Hotline & Ticket riêng",
                ].map((feat, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-neutral-700 dark:text-neutral-300">
                    <CheckCircle2 className="w-4 h-4 text-neutral-900 dark:text-neutral-100 shrink-0" />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Lịch sử thanh toán gói */}
          <div className="space-y-6">
            <div className="rounded-2xl border border-neutral-200/80 bg-white p-6 shadow-xs dark:border-neutral-800 dark:bg-neutral-900">
              <h3 className="text-sm font-bold text-neutral-950 dark:text-white mb-4">
                Lịch sử thanh toán gói SaaS
              </h3>
              <div className="space-y-4">
                {[
                  {
                    code: "INV-2026-001",
                    date: "01/01/2026",
                    amount: "4.788.000 đ",
                    period: "Gói 12 tháng (Giảm 15%)",
                    status: "Thành công",
                  },
                  {
                    code: "INV-2025-001",
                    date: "01/01/2025",
                    amount: "4.788.000 đ",
                    period: "Gói 12 tháng",
                    status: "Thành công",
                  },
                ].map((item, i) => (
                  <div
                    key={i}
                    className="p-3.5 rounded-xl bg-neutral-50/80 dark:bg-neutral-800/50 border border-neutral-100 dark:border-neutral-800 space-y-1.5"
                  >
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-mono font-bold text-neutral-950 dark:text-white">{item.code}</span>
                      <Badge variant="neutral" size="xs">{item.status}</Badge>
                    </div>
                    <div className="flex justify-between items-center text-xs text-neutral-500">
                      <span>{item.period}</span>
                      <span className="font-bold text-neutral-950 dark:text-white">{item.amount}</span>
                    </div>
                    <div className="text-[11px] text-neutral-400">{item.date}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 4: BẢO MẬT & PHIÊN ĐĂNG NHẬP ================= */}
      {activeTab === "security" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Đổi mật khẩu form */}
          <div className="lg:col-span-2 space-y-6">
            <div className="rounded-2xl border border-neutral-200/80 bg-white p-6 shadow-xs dark:border-neutral-800 dark:bg-neutral-900">
              <div className="pb-4 mb-5 border-b border-neutral-100 dark:border-neutral-800">
                <h3 className="text-base font-bold text-neutral-950 dark:text-white">
                  Đổi mật khẩu tài khoản
                </h3>
                <p className="text-xs text-neutral-500 dark:text-neutral-400">
                  Nên sử dụng mật khẩu mạnh gồm chữ hoa, chữ thường, số và ký tự đặc biệt
                </p>
              </div>

              {passwordSuccess && (
                <div className="mb-4 flex items-center gap-2 p-3.5 rounded-xl bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900 text-xs font-semibold">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 dark:text-emerald-600" />
                  Mật khẩu của bạn đã được cập nhật thành công!
                </div>
              )}

              <form onSubmit={handleChangePassword} className="space-y-4 max-w-lg">
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5">
                    Mật khẩu hiện tại <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="password"
                    value={passwordForm.currentPassword}
                    onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                    placeholder="••••••••"
                    required
                    className="w-full rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50/60 dark:bg-neutral-800 px-3.5 py-2.5 text-sm text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-900 dark:focus:ring-neutral-100/10 dark:focus:border-neutral-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5">
                    Mật khẩu mới <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="password"
                    value={passwordForm.newPassword}
                    onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                    placeholder="••••••••"
                    required
                    className="w-full rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50/60 dark:bg-neutral-800 px-3.5 py-2.5 text-sm text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-900 dark:focus:ring-neutral-100/10 dark:focus:border-neutral-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5">
                    Xác nhận lại mật khẩu mới <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="password"
                    value={passwordForm.confirmPassword}
                    onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                    placeholder="••••••••"
                    required
                    className="w-full rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50/60 dark:bg-neutral-800 px-3.5 py-2.5 text-sm text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-900 dark:focus:ring-neutral-100/10 dark:focus:border-neutral-100"
                  />
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-xl bg-neutral-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-white transition cursor-pointer"
                  >
                    <KeyRound className="w-4 h-4" />
                    Cập nhật mật khẩu
                  </button>
                </div>
              </form>
            </div>

            {/* Quản lý 2FA */}
            <div className="rounded-2xl border border-neutral-200/80 bg-white p-6 shadow-xs dark:border-neutral-800 dark:bg-neutral-900">
              <div className="flex items-center justify-between">
                <div className="flex items-start gap-3">
                  <div className="p-2.5 rounded-xl bg-neutral-100 dark:bg-neutral-800 text-neutral-900 dark:text-white">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-neutral-950 dark:text-white">
                      Xác thực 2 yếu tố (2FA qua SMS / Google Authenticator)
                    </h4>
                    <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
                      Bảo vệ an toàn tài khoản quản trị khi đăng nhập từ máy tính lạ
                    </p>
                  </div>
                </div>
                <Badge variant="neutral" size="sm" dot>Đang bật</Badge>
              </div>
            </div>
          </div>

          {/* Phiên đăng nhập gần đây */}
          <div className="space-y-6">
            <div className="rounded-2xl border border-neutral-200/80 bg-white p-6 shadow-xs dark:border-neutral-800 dark:bg-neutral-900">
              <div className="pb-3 mb-4 border-b border-neutral-100 dark:border-neutral-800 flex items-center justify-between">
                <h3 className="text-sm font-bold text-neutral-950 dark:text-white">
                  Thiết bị & Phiên hoạt động
                </h3>
                <Smartphone className="w-4 h-4 text-neutral-400" />
              </div>

              <div className="space-y-4">
                {loginSessions.map((session) => (
                  <div
                    key={session.id}
                    className="p-3 rounded-xl border border-neutral-100 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-800/40 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-neutral-950 dark:text-white">
                        {session.device}
                      </span>
                      {session.current && (
                        <span className="text-[10px] font-bold text-neutral-900 bg-neutral-200 dark:bg-neutral-700 dark:text-white px-1.5 py-0.5 rounded">
                          Hiện tại
                        </span>
                      )}
                    </div>
                    <div className="flex items-center justify-between text-neutral-500 dark:text-neutral-400 text-[11px]">
                      <span>{session.location} • {session.ip}</span>
                      <span>{session.time}</span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-neutral-100 dark:border-neutral-800 text-center">
                <button
                  type="button"
                  onClick={() => alert("Đã đăng xuất khỏi tất cả các thiết bị khác thành công!")}
                  className="text-xs font-semibold text-red-600 hover:text-red-700 transition cursor-pointer"
                >
                  Đăng xuất tất cả các thiết bị khác
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}