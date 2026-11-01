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
  Receipt,
  ShieldAlert,
  ShieldCheck,
  Calendar,
} from "lucide-react";
import Badge from "../ui/Badge";
import ProfileHero from "../ui/ProfileHero";
import IdentityInfoCard from "../ui/IdentityInfoCard";
import BankInfoCard from "../ui/BankInfoCard";
import api from "../util/api";
import { useUser } from "../../context/UserContext";

const fmtMoney = (val) =>
  typeof val === "number"
    ? val.toLocaleString("vi-VN", { style: "currency", currency: "VND" })
    : val || "—";

const fmtDate = (iso) => {
  if (!iso) return "—";
  try {
    const d = new Date(iso);
    return isNaN(d.getTime()) ? iso : d.toLocaleDateString("vi-VN");
  } catch {
    return iso;
  }
};

export default function UserProfile() {
  const { refreshUser } = useUser();
  const location = useLocation();
  const isDashboard =
    location.pathname.startsWith("/dashboard") ||
    location.pathname.startsWith("/admin");

  // ─── 2. KHAI BÁO STATE ─────────────────────────────
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [detail, setDetail] = useState(null); // Chứa toàn bộ data từ API (get_user_detail)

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
        const data = await api.get("/api/user/me");
        setDetail(data);

        // Bóc tách user object khớp với BE get_user_detail
        const u = data?.user || (data?.id ? data : {});

        // Đổ data thật vào Form
        setFormData({
          name: u.name || "",
          email: u.email || "",
          phone: u.phone && u.phone !== "Chưa có" ? u.phone : "",
          cccd: u.cccd || "",
          cccdDate: u.cccdIssueDate
            ? String(u.cccdIssueDate).split("T")[0]
            : "",
          cccdPlace: u.cccdIssuePlace || "",
          dob: u.dob ? String(u.dob).split("T")[0] : "",
          gender: u.gender || "Nam",
          address: u.address || "",
          bio: u.bio || "",
          businessName: u.businessName || "",
          taxCode: u.taxCode || "",
          bankName: u.bankName || "",
          bankAccount: u.bankAccount || "",
          bankOwner: u.bankOwner || "",
        });
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  // ─── 4. DERIVED (Khớp y như AdminUserDetail.jsx:L66-L76) ───
  const user = detail?.user || (detail?.id ? detail : {});
  const contract = detail?.contract;
  const houses = detail?.houses || [];
  const invoices = detail?.invoices || [];

  const isLandlord = user.role === "LANDLORD";
  const isSuperAdmin = user.role === "SUPER_ADMIN";
  const isLocked = user.status === "SUSPENDED" || user.status === "BANNED";
  const isPaid = detail?.paymentStatus === "PAID";

  const roomDisplay = isLandlord
    ? `${houses.length} dãy trọ`
    : contract?.room?.name || "Chưa xếp phòng";

  const dashboardLink = isSuperAdmin ? "/admin/dashboard" : "/dashboard";

  // Tổng số phòng của landlord
  const totalRooms = houses.reduce(
    (acc, p) => acc + (p.roomCount || 0),
    0,
  );

  const roleLabel = isSuperAdmin
    ? "Quản trị viên"
    : isLandlord
      ? "Chủ trọ (Landlord)"
      : "Khách thuê (Tenant)";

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

  const tabs = isLandlord
    ? [
        { id: "personal", label: "Hồ sơ cá nhân", icon: User },
        {
          id: "properties",
          label: "Cơ sở nhà trọ",
          icon: Building2,
          count: houses.length,
        },
        { id: "subscription", label: "Gói cước SaaS", icon: Sparkles },
      ]
    : [
        { id: "personal", label: "Hồ sơ cá nhân", icon: User },
        {
          id: "residence",
          label: "Phòng & Hợp đồng",
          icon: Home,
        },
        {
          id: "invoices",
          label: "Lịch sử hóa đơn",
          icon: Receipt,
          count: invoices.length,
        },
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
      {/* BREADCRUMB & HEADER */}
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
            {user.cccd || formData.cccd ? "Đã xác thực CCCD" : "Chưa xác thực"}
          </Badge>
          <span className="inline-flex items-center px-3.5 py-1.5 rounded-lg text-xs font-bold bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900 shadow-xs">
            {isLandlord ? "Gói Pro Doanh Nghiệp" : "Thành viên TrọHub"}
          </span>
        </div>
      </div>

      {/* PROFILE HERO */}
      <ProfileHero
        name={formData.name || user.name}
        roleLabel={roleLabel}
        businessName={
          isLandlord
            ? "Chủ nhà trọ đối tác TrọHub"
            : contract?.room?.name
              ? `Phòng: ${contract.room.name} (${contract.house?.name || ""})`
              : "Khách thuê hệ thống"
        }
        email={formData.email || user.email}
        phone={formData.phone || user.phone}
        address={formData.address || user.address || "—"}
        avatar={user.avatar}
        partnerBadge={isLandlord ? "SaaS TrọHub Partner" : "Thành viên TrọHub"}
        roleBadge={
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`rounded-lg px-2.5 py-1 text-xs font-bold ${
                isSuperAdmin
                  ? "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                  : isLandlord
                    ? "bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300"
                    : "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300"
              }`}
            >
              {roleLabel}
            </span>
            <span
              className={`rounded-lg px-2.5 py-1 text-xs font-bold border ${
                isLocked
                  ? "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950 dark:text-rose-400"
                  : "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-400"
              }`}
            >
              {isLocked ? "Tạm khóa" : "Đang hoạt động"}
            </span>
            {!isLandlord && !isSuperAdmin && (
              <span
                className={`rounded-lg px-2.5 py-1 text-xs font-bold border ${
                  isPaid
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-400"
                    : "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950 dark:text-rose-400"
                }`}
              >
                {isPaid ? "Đã thanh toán phòng" : "Chưa thanh toán phòng"}
              </span>
            )}
          </div>
        }
        actions={
          (isLandlord || isSuperAdmin) && (
            <Link
              to={dashboardLink}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs sm:text-sm font-semibold rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-white transition shadow-xs"
            >
              <LayoutDashboard className="w-4 h-4" /> Vào trang quản lý
            </Link>
          )
        }
        metrics={
          <>
            <div className="p-3.5 sm:p-4 rounded-xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-100 dark:border-neutral-800/80">
              <span className="text-[11px] sm:text-xs font-medium text-neutral-500 dark:text-neutral-400 block">
                {isLandlord ? "Cơ sở quản lý" : "Phòng đang ở"}
              </span>
              <span className="text-base sm:text-lg font-bold text-neutral-950 dark:text-white truncate block">
                {roomDisplay}
              </span>
            </div>

            {isLandlord ? (
              <div className="p-3.5 sm:p-4 rounded-xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-100 dark:border-neutral-800/80">
                <span className="text-[11px] sm:text-xs font-medium text-neutral-500 dark:text-neutral-400 block">
                  Tổng số phòng
                </span>
                <span className="text-base sm:text-lg font-bold text-neutral-950 dark:text-white">
                  {totalRooms} Phòng
                </span>
              </div>
            ) : (
              <div className="p-3.5 sm:p-4 rounded-xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-100 dark:border-neutral-800/80">
                <span className="text-[11px] sm:text-xs font-medium text-neutral-500 dark:text-neutral-400 block">
                  Tiền phòng tháng này
                </span>
                <span
                  className={`text-base sm:text-lg font-bold ${
                    isPaid ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"
                  }`}
                >
                  {isPaid ? "Đã thanh toán" : "Chưa thanh toán"}
                </span>
              </div>
            )}

            <div className="p-3.5 sm:p-4 rounded-xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-100 dark:border-neutral-800/80">
              <span className="text-[11px] sm:text-xs font-medium text-neutral-500 dark:text-neutral-400 block">
                {isLandlord ? "Thời hạn gói SaaS" : "Hợp đồng thuê"}
              </span>
              <span className="text-base sm:text-lg font-bold text-neutral-900 dark:text-neutral-100">
                {isLandlord
                  ? "Đang hoạt động"
                  : contract?.isActive
                    ? "Hiệu lực"
                    : "Chưa có"}
              </span>
            </div>

            <div className="p-3.5 sm:p-4 rounded-xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-100 dark:border-neutral-800/80">
              <span className="text-[11px] sm:text-xs font-medium text-neutral-500 dark:text-neutral-400 block">
                Vai trò
              </span>
              <span className="text-base sm:text-lg font-bold text-neutral-950 dark:text-white">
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
              className={`flex items-center gap-2 px-4 sm:px-5 py-2.5 text-xs sm:text-sm font-semibold rounded-xl transition-all whitespace-nowrap cursor-pointer ${
                isActive
                  ? "bg-white dark:bg-neutral-800 text-neutral-950 dark:text-white shadow-xs"
                  : "text-neutral-600 dark:text-neutral-400 hover:bg-white/60"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
              {tab.count !== undefined && (
                <span
                  className={`ml-1 px-1.5 py-0.5 text-[10px] font-bold rounded-full ${
                    isActive
                      ? "bg-neutral-200 text-neutral-900"
                      : "bg-neutral-200/80 text-neutral-600"
                  }`}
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
            {/* THÔNG TIN HỆ THỐNG */}
            <div className="rounded-2xl border border-neutral-200/80 bg-white p-6 shadow-xs dark:border-neutral-800 dark:bg-neutral-900">
              <h3 className="text-base font-bold text-neutral-950 dark:text-white mb-4 pb-3 border-b border-neutral-100 dark:border-neutral-800">
                Thông tin tài khoản hệ thống
              </h3>
              <div className="space-y-3 text-xs sm:text-sm">
                <div className="flex justify-between items-center py-1.5 border-b border-neutral-100 dark:border-neutral-800">
                  <span className="text-neutral-500">Mã người dùng:</span>
                  <span className="font-mono font-bold text-neutral-800 dark:text-neutral-200">
                    UID-{user.id?.slice(0, 8) || "—"}
                  </span>
                </div>
                <div className="flex justify-between items-center py-1.5 border-b border-neutral-100 dark:border-neutral-800">
                  <span className="text-neutral-500">Loại tài khoản:</span>
                  <b className="text-neutral-800 dark:text-neutral-200">
                    {user.role || "TENANT"}
                  </b>
                </div>
                <div className="flex justify-between items-center py-1.5 border-b border-neutral-100 dark:border-neutral-800">
                  <span className="text-neutral-500">Tình trạng CCCD:</span>
                  <span className="font-semibold text-emerald-600">
                    {user.cccd ? "Đã xác minh" : "Chưa xác minh"}
                  </span>
                </div>
                <div className="flex justify-between items-center py-1.5">
                  <span className="text-neutral-500">Ngày tham gia:</span>
                  <span className="font-medium text-neutral-800 dark:text-neutral-200">
                    {fmtDate(user.createdAt)}
                  </span>
                </div>
              </div>
            </div>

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

      {/* TAB 2: CƠ SỞ NHÀ TRỌ (Dành cho Landlord) */}
      {activeTab === "properties" && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h3 className="text-base sm:text-lg font-bold text-neutral-950 dark:text-white">
                Danh sách chi nhánh dãy trọ ({houses.length})
              </h3>
              <p className="text-xs text-neutral-500">
                Toàn bộ các cơ sở nhà trọ đang quản lý trên hệ thống
              </p>
            </div>
            <Link
              to="/rooms"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs sm:text-sm font-semibold rounded-xl bg-neutral-900 text-white shadow-xs hover:bg-neutral-800 transition"
            >
              <Home className="w-4 h-4" /> Đi đến Quản lý phòng
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {houses.length === 0 ? (
              <div className="col-span-full rounded-2xl border border-neutral-200/80 bg-white p-8 text-center text-xs text-neutral-500 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400">
                Chưa có dãy trọ nào.
              </div>
            ) : (
              houses.map((prop) => (
                <div
                  key={prop.id}
                  className="overflow-hidden rounded-2xl border bg-white dark:bg-neutral-900 border-neutral-200/80 dark:border-neutral-800 shadow-xs flex flex-col hover:border-neutral-300 dark:hover:border-neutral-700 transition"
                >
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div>
                      <h4 className="text-sm sm:text-base font-bold text-neutral-950 dark:text-white line-clamp-1">
                        {prop.name}
                      </h4>
                      <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400 line-clamp-2 flex items-start gap-1">
                        <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5 text-neutral-400" />{" "}
                        {prop.address}
                      </p>
                    </div>
                    <div className="space-y-2 pt-2 border-t border-neutral-100 dark:border-neutral-800">
                      <div className="flex justify-between text-xs">
                        <span className="text-neutral-500">Số lượng phòng:</span>
                        <span className="font-bold text-neutral-900 dark:text-white">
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

      {/* TAB 2 DÀNH CHO TENANT: PHÒNG & HỢP ĐỒNG */}
      {activeTab === "residence" && (
        <div className="w-full p-6 sm:p-7 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 space-y-6 shadow-xs">
          <div className="pb-4 border-b border-neutral-100 dark:border-neutral-800">
            <h3 className="text-base sm:text-lg font-bold text-neutral-950 dark:text-white">
              Hợp đồng & Phòng đang thuê
            </h3>
            <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400">
              {contract
                ? "Chi tiết hợp đồng thuê phòng hiện tại của bạn"
                : "Bạn chưa được gán vào hợp đồng thuê nào."}
            </p>
          </div>

          {contract ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 text-xs sm:text-sm">
              <div className="p-4 sm:p-5 rounded-xl bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-100 dark:border-neutral-800 space-y-2">
                <span className="text-[11px] font-semibold text-neutral-500 uppercase block">
                  Phòng ở
                </span>
                <b className="text-base sm:text-lg font-bold text-neutral-900 dark:text-white block">
                  {contract.room?.name || "—"}
                </b>
                <p className="text-xs text-neutral-500">
                  Loại phòng: {contract.room?.categoryName || "Tiêu chuẩn"}
                </p>
              </div>

              <div className="p-4 sm:p-5 rounded-xl bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-100 dark:border-neutral-800 space-y-2">
                <span className="text-[11px] font-semibold text-neutral-500 uppercase block">
                  Thời hạn thuê
                </span>
                <b className="text-base sm:text-lg font-bold text-neutral-900 dark:text-white block">
                  {fmtDate(contract.startDate)} — {fmtDate(contract.endDate)}
                </b>
                <p
                  className={`text-xs font-semibold ${
                    contract.isActive ? "text-emerald-600" : "text-neutral-500"
                  }`}
                >
                  {contract.isActive
                    ? "Hợp đồng đang có hiệu lực"
                    : "Hợp đồng đã kết thúc"}
                </p>
              </div>

              <div className="p-4 sm:p-5 rounded-xl bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-100 dark:border-neutral-800 space-y-2">
                <span className="text-[11px] font-semibold text-neutral-500 uppercase block">
                  Giá thuê & Tiền cọc
                </span>
                <b className="text-base sm:text-lg font-bold text-neutral-900 dark:text-white block">
                  {fmtMoney(contract.room?.price)} / tháng
                </b>
                <p className="text-xs text-neutral-500">
                  Tiền cọc: {fmtMoney(contract.deposit)}
                </p>
              </div>

              <div className="p-4 sm:p-5 rounded-xl bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-100 dark:border-neutral-800 space-y-2">
                <span className="text-[11px] font-semibold text-neutral-500 uppercase block">
                  Chủ trọ quản lý
                </span>
                <b className="text-base sm:text-lg font-bold text-neutral-900 dark:text-white block">
                  {contract.house?.landlord?.name || "—"}
                </b>
                <p className="text-xs text-neutral-500">
                  Hotline: {contract.house?.landlord?.phone || "Chưa có"}
                </p>
              </div>

              <div className="sm:col-span-2 lg:col-span-2 p-4 sm:p-5 rounded-xl bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-100 dark:border-neutral-800">
                <span className="text-[11px] font-semibold text-neutral-500 uppercase block mb-1">
                  Địa chỉ nhà trọ
                </span>
                <p className="text-sm sm:text-base text-neutral-800 dark:text-neutral-200">
                  <b>{contract.house?.name}</b> — {contract.house?.address}
                </p>
              </div>
            </div>
          ) : (
            <div className="p-8 text-center text-xs sm:text-sm text-neutral-500">
              Bạn chưa có hợp đồng thuê phòng nào đang hoạt động.
            </div>
          )}
        </div>
      )}

      {/* TAB 3 DÀNH CHO TENANT: LỊCH SỬ HÓA ĐƠN */}
      {activeTab === "invoices" && (
        <div className="w-full p-6 sm:p-7 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 space-y-4 shadow-xs">
          <div className="pb-4 border-b border-neutral-100 dark:border-neutral-800">
            <h3 className="text-base sm:text-lg font-bold text-neutral-950 dark:text-white">
              Lịch sử hóa đơn phòng ({invoices.length})
            </h3>
            <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400">
              Theo dõi tiền phòng và tình trạng đóng tiền qua các tháng
            </p>
          </div>

          {invoices.length === 0 ? (
            <div className="p-8 text-center text-xs sm:text-sm text-neutral-500">
              Chưa có hóa đơn nào được tạo cho phòng của bạn.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-neutral-200 dark:border-neutral-700 text-neutral-500 text-[11px] uppercase tracking-wider">
                    <th className="py-3 px-4">Mã hóa đơn</th>
                    <th className="py-3 px-4">Kỳ hóa đơn</th>
                    <th className="py-3 px-4">Tổng tiền</th>
                    <th className="py-3 px-4">Đã thanh toán</th>
                    <th className="py-3 px-4">Trạng thái</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800 font-medium">
                  {invoices.map((inv) => {
                    const isInvPaid = inv.status === "PAID";
                    return (
                      <tr key={inv.id} className="hover:bg-neutral-50/50 dark:hover:bg-neutral-800/40">
                        <td className="py-3 px-4 font-mono font-bold text-neutral-700 dark:text-neutral-300">
                          INV-{inv.id?.slice(0, 8)}
                        </td>
                        <td className="py-3 px-4 font-semibold text-neutral-900 dark:text-white">
                          Tháng {inv.billingMonth}
                        </td>
                        <td className="py-3 px-4 font-bold text-neutral-900 dark:text-white">
                          {fmtMoney(inv.totalAmount)}
                        </td>
                        <td className="py-3 px-4 text-neutral-600 dark:text-neutral-400">
                          {fmtMoney(inv.amountPaid)}
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold border ${
                              isInvPaid
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-400"
                                : "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950 dark:text-rose-400"
                            }`}
                          >
                            {isInvPaid ? "Đã thanh toán" : "Chưa thanh toán"}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: GÓI CƯỚC SAAS (Dành cho Landlord) */}
      {activeTab === "subscription" && (
        <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs dark:border-neutral-800 dark:bg-neutral-900">
          <h3 className="text-lg font-bold text-neutral-950 dark:text-white">
            Gói TrọHub Pro Doanh Nghiệp
          </h3>
          <p className="text-xs text-neutral-500 mt-1">
            Gói cước đang hoạt động bình thường trên hệ thống vận hành Trọ Hub.
          </p>
        </div>
      )}
    </div>
  );
}
