import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  User,
  Building2,
  MapPin,
  CheckCircle2,
  Home,
  Sparkles,
  LayoutDashboard,
  ChevronRight,
  Loader2,
} from "lucide-react";
import Badge from "../ui/Badge";
import ProfileHero from "../ui/ProfileHero";
import IdentityInfoCard from "../ui/IdentityInfoCard";
import BankInfoCard from "../ui/BankInfoCard";
import api from "../util/api";
import { useUser } from "../../context/UserContext";

export default function UserProfile() {
  const { refreshUser } = useUser();
  const location = useLocation();
  const isDashboard =
    location.pathname.startsWith("/dashboard") ||
    location.pathname.startsWith("/admin");

  // ─── 2. KHAI BÁO STATE ─────────────────────────────
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [detail, setDetail] = useState(null); // Chứa toàn bộ data từ API

  const [activeTab, setActiveTab] = useState("personal");
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Form data cho phép user chỉnh sửa
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    cccd: "",
    cccdDate: "",
    cccdPlace: "",
    dob: "",
    gender: "",
    address: "",
    businessName: "",
    taxCode: "",
    bankName: "",
    bankAccount: "",
    bankOwner: "",
    bio: "",
  });

  // ─── 3. FETCH API TỪ BACKEND ─────────────────────────
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        // TODO: Sửa lại URL API lấy thông tin cá nhân của m (VD: /api/user/me)
        const data = await api.get("/api/user/me");

        setDetail(data);

        // Đổ data thật vào Form
        setFormData({
          name: data.name || "",
          email: data.email || "",
          phone: data.phone || "",
          cccd: data.cccd || "",
          cccdDate: data.cccdIssueDate
            ? String(data.cccdIssueDate).split("T")[0]
            : "",
          cccdPlace: data.cccdIssuePlace || "",
          dob: data.dob ? String(data.dob).split("T")[0] : "",
          gender: data.gender || "",
          address: data.address || "",
          bio: data.bio || "",
          businessName: data.businessName || "",
          taxCode: data.taxCode || "",
          bankName: data.bankName || "",
          bankAccount: data.bankAccount || "",
          bankOwner: data.bankOwner || "",
        });
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  // ─── 4. DERIVED DATA (Bóc tách data) ─────────────────
  const isSuperAdmin = detail?.role === "SUPER_ADMIN";
  const isLandlord = detail?.role === "LANDLORD";
  const dashboardLink = isSuperAdmin ? "/admin/dashboard" : "/dashboard";

  // Mảng dãy trọ thật từ API
  const properties = detail?.houses || [];

  // API chỉ trả về roomCount (không có số phòng đã thuê)
  const totalRooms = properties.reduce(
    (acc, p) => acc + (p.roomCount || 0),
    0,
  );

  const roleLabel = isSuperAdmin
    ? "Quản trị viên"
    : isLandlord
      ? "Chủ trọ (Landlord)"
      : "Khách thuê";

  const hasBankInfo = Boolean(
    formData.bankName ||
      formData.bankAccount ||
      formData.bankOwner ||
      formData.taxCode,
  );

  // ─── 5. HANDLERS (Xử lý sự kiện) ─────────────────────
  const handleSaveInfo = async (e) => {
    e.preventDefault();
    try {
      // Chỉ gửi các field BE thực sự nhận (Update_Profile)
      // "" -> null để tránh lỗi 422 của datetime
      const payload = {
        name: formData.name.trim(),
        phone: formData.phone.trim() || null,
        cccd: formData.cccd.trim() || null,
        cccdIssueDate: formData.cccdDate || null,
        cccdIssuePlace: formData.cccdPlace.trim() || null,
        dob: formData.dob || null,
        gender: formData.gender || null,
        address: formData.address.trim() || null,
        bio: formData.bio.trim() || null,
      };
      await api.put("/api/user/me", payload);
      // Đồng bộ Context -> Header/Sidebar đổi tên, avatar ngay không cần F5
      await refreshUser();
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      alert("Lỗi khi lưu: " + err.message);
    }
  };

  const tabs = [
    { id: "personal", label: "Hồ sơ cá nhân", icon: User },
    {
      id: "properties",
      label: "Cơ sở nhà trọ",
      icon: Building2,
      count: properties.length,
    },
    { id: "subscription", label: "Gói cước SaaS", icon: Sparkles },
  ];

  // ─── 6. RENDER LOADING / ERROR ───────────────────────
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-20 h-[60vh]">
        <Loader2 className="w-8 h-8 text-blue-500 animate-spin mb-3" />
        <p className="text-sm text-neutral-500">Đang tải hồ sơ...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-20 text-rose-500">
        Lỗi tải dữ liệu: {error}
      </div>
    );
  }

  return (
    <div className="w-full space-y-6">
      {/* BREADCRUMB & HEADER (Giữ nguyên UI của m) */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-neutral-500 dark:text-neutral-400">
            {isDashboard ? (
              <Link
                to={dashboardLink}
                className="hover:text-neutral-900 dark:hover:text-white transition"
              >
                Trang quản trị
              </Link>
            ) : (
              <Link
                to="/"
                className="hover:text-neutral-900 dark:hover:text-white transition"
              >
                Trang chủ
              </Link>
            )}
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-neutral-800 dark:text-neutral-200">
              {isDashboard ? "Tài khoản & Cá nhân" : "Thông tin cá nhân"}
            </span>
          </div>
          <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-neutral-950 dark:text-white">
            Hồ sơ cá nhân Trọ Hub
          </h1>
          <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400">
            Quản lý thông tin định danh, chi nhánh vận hành và gói dịch vụ
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Badge variant="neutral" size="md" dot>
            {formData.cccd ? "Đã xác thực CCCD" : "Chưa xác thực"}
          </Badge>
          <span className="inline-flex items-center px-3.5 py-1.5 rounded-lg text-xs font-bold bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900 shadow-xs">
            Gói Pro Doanh Nghiệp
          </span>
        </div>
      </div>

      {/* PROFILE HERO */}
      <ProfileHero
        name={formData.name}
        roleLabel={roleLabel}
        businessName={formData.businessName}
        email={formData.email}
        phone={formData.phone}
        address={formData.address}
        partnerBadge="SaaS TrọHub Partner"
        actions={
          <>
            {isLandlord || isSuperAdmin ? (
              <Link
                to={dashboardLink}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs sm:text-sm font-semibold rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-white transition shadow-xs"
              >
                <LayoutDashboard className="w-4 h-4" /> Vào trang quản lý
              </Link>
            ) : null}
            <button
              type="button"
              onClick={() => setActiveTab("personal")}
              className="inline-flex items-center gap-1.5 px-4 sm:px-5 py-2.5 text-xs sm:text-sm font-semibold rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-white shadow-xs transition cursor-pointer"
            >
              Chỉnh sửa hồ sơ
            </button>
          </>
        }
        metrics={
          <>
            <div className="p-3.5 sm:p-4 rounded-xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-100 dark:border-neutral-800/80">
              <span className="text-[11px] sm:text-xs font-medium text-neutral-500 dark:text-neutral-400 block">
                Cơ sở quản lý
              </span>
              <span className="text-lg sm:text-xl font-bold text-neutral-950 dark:text-white">
                {properties.length} Dãy trọ
              </span>
            </div>
            <div className="p-3.5 sm:p-4 rounded-xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-100 dark:border-neutral-800/80">
              <span className="text-[11px] sm:text-xs font-medium text-neutral-500 dark:text-neutral-400 block">
                Tổng số phòng
              </span>
              <span className="text-lg sm:text-xl font-bold text-neutral-950 dark:text-white">
                {totalRooms} Phòng
              </span>
            </div>
            <div className="p-3.5 sm:p-4 rounded-xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-100 dark:border-neutral-800/80">
              <span className="text-[11px] sm:text-xs font-medium text-neutral-500 dark:text-neutral-400 block">
                Thời hạn gói SaaS
              </span>
              <span className="text-lg sm:text-xl font-bold text-neutral-900 dark:text-neutral-100">
                Đang hoạt động
              </span>
            </div>
            <div className="p-3.5 sm:p-4 rounded-xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-100 dark:border-neutral-800/80">
              <span className="text-[11px] sm:text-xs font-medium text-neutral-500 dark:text-neutral-400 block">
                Vai trò
              </span>
              <span className="text-lg sm:text-xl font-bold text-neutral-950 dark:text-white">
                {roleLabel}
              </span>
            </div>
          </>
        }
      />

      {/* TABS NAVIGATION */}
      <div className="flex items-center gap-2 p-2 bg-neutral-100/90 dark:bg-neutral-900 rounded-2xl border border-neutral-200/80 dark:border-neutral-800 overflow-x-auto scrollbar-hide">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 sm:px-5 py-2.5 text-xs sm:text-sm font-semibold rounded-xl transition-all whitespace-nowrap cursor-pointer ${isActive ? "bg-white dark:bg-neutral-800 text-neutral-950 dark:text-white shadow-xs" : "text-neutral-600 dark:text-neutral-400 hover:bg-white/60"}`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
              {tab.count !== undefined && (
                <span
                  className={`ml-1 px-1.5 py-0.5 text-[10px] font-bold rounded-full ${isActive ? "bg-neutral-200 text-neutral-900" : "bg-neutral-200/80 text-neutral-600"}`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* TOAST */}
      {saveSuccess && (
        <div className="flex items-center justify-between p-4 rounded-xl bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900 shadow-md">
          <div className="flex items-center gap-2 text-sm font-medium">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 dark:text-emerald-600" />
            <span>Thông tin cá nhân đã được lưu thành công!</span>
          </div>
        </div>
      )}

      {/* TAB 1: HỒ SƠ CÁ NHÂN */}
      {activeTab === "personal" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 xl:grid-cols-12 gap-6">
          <div className="lg:col-span-2 xl:col-span-8">
            <IdentityInfoCard
              data={formData}
              onChange={(field, val) =>
                setFormData((prev) => ({ ...prev, [field]: val }))
              }
              onSubmit={handleSaveInfo}
              title="Thông tin định danh"
              subtitle="Dữ liệu pháp lý dùng cho việc ký kết hợp đồng điện tử"
              badgeText="Định danh cấp 2"
            />
          </div>
          <div className="lg:col-span-1 xl:col-span-4 space-y-6">
            {hasBankInfo ? (
              <BankInfoCard
                bankName={formData.bankName}
                bankAccount={formData.bankAccount}
                bankOwner={formData.bankOwner}
                taxCode={formData.taxCode}
              />
            ) : (
              <div className="w-full rounded-2xl border border-neutral-200/80 bg-white p-6 sm:p-7 shadow-xs dark:border-neutral-800 dark:bg-neutral-900">
                <h3 className="text-base font-bold text-neutral-950 dark:text-white">
                  Thông tin thanh toán ngân hàng
                </h3>
                <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
                  Chưa cập nhật thông tin ngân hàng.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: CƠ SỞ NHÀ TRỌ */}
      {activeTab === "properties" && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <h3 className="text-base sm:text-lg font-bold text-neutral-950 dark:text-white">
              Danh sách chi nhánh ({properties.length})
            </h3>
            <Link
              to="/rooms"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs sm:text-sm font-semibold rounded-xl bg-neutral-900 text-white shadow-xs"
            >
              <Home className="w-4 h-4" /> Đi đến Quản lý phòng
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {properties.length === 0 ? (
              <div className="col-span-full rounded-2xl border border-neutral-200/80 bg-white p-8 text-center text-xs text-neutral-500 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400">
                Chưa có dãy trọ nào.
              </div>
            ) : (
              properties.map((prop) => (
                <div
                  key={prop.id}
                  className="overflow-hidden rounded-2xl border bg-white shadow-xs flex flex-col"
                >
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div>
                      <h4 className="text-sm sm:text-base font-bold text-neutral-950 line-clamp-1">
                        {prop.name}
                      </h4>
                      <p className="mt-1 text-xs text-neutral-500 line-clamp-2 flex items-start gap-1">
                        <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5" />{" "}
                        {prop.address}
                      </p>
                    </div>
                    <div className="space-y-2 pt-2 border-t border-neutral-100">
                      <div className="flex justify-between text-xs">
                        <span className="text-neutral-500">Số phòng:</span>
                        <span className="font-bold">
                          {prop.roomCount || 0} phòng
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 3: GÓI CƯỚC SAAS (Tạm giữ nguyên UI mẫu, sau này nối API Subscription) */}
      {activeTab === "subscription" && (
        <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs">
          <h3 className="text-lg font-bold">Gói TrọHub Pro Doanh Nghiệp</h3>
          <p className="text-xs text-neutral-500 mt-1">
            Hệ thống đang hoạt động bình thường. Vui lòng kiểm tra lại API
            Subscription để lấy thông tin chi tiết.
          </p>
        </div>
      )}
    </div>
  );
}
