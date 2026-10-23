import React, { useState } from "react";
import { useParams, useNavigate, useLocation, Link } from "react-router-dom";
import {
  ArrowLeft,
  ChevronRight,
  ShieldAlert,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  KeyRound,
  Home,
  Receipt,
  History,
  DoorOpen,
  User,
  Calendar,
  AlertTriangle,
} from "lucide-react";
import ProfileHero from "../ui/ProfileHero";
import IdentityInfoCard from "../ui/IdentityInfoCard";
import Badge from "../ui/Badge";
import Modal from "../ui/Modal";

export default function AdminUserDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  // Nhận dữ liệu user từ state điều hướng hoặc dùng fallback
  const passedUser = location.state?.user;

  // State thông tin người dùng được quản lý
  const [userState, setUserState] = useState({
    id: id || passedUser?.id || "user-01",
    name: passedUser?.name || "Nguyễn Văn Test",
    role: passedUser?.role || "TENANT",
    email: passedUser?.email || "test.nguyen@trohub.vn",
    phone: passedUser?.phone || "0987 654 321",
    room_number: passedUser?.room_number || "P.101 - Nhà trọ Bình An",
    loaiphong: passedUser?.loaiphong || "Phòng tiêu chuẩn",
    thanh_toan: passedUser?.thanh_toan || "no",
    date_in: passedUser?.date_in || "01/01/2026",
    isLocked: false,
    cccd: "092002012345",
    cccdDate: "12/04/2022",
    cccdPlace: "Cục Cảnh sát QLHC về TTXH",
    dob: "1998-08-15",
    gender: "Nam",
    address: "Số 123 Đường 3/2, Phường Xuân Khánh, Quận Ninh Kiều, TP. Cần Thơ",
  });

  const [activeTab, setActiveTab] = useState("info");
  const [isResetPasswordModalOpen, setIsResetPasswordModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // 1. Thao tác Khóa / Mở khóa tài khoản
  const handleToggleLock = () => {
    const nextStatus = !userState.isLocked;
    setUserState((prev) => ({ ...prev, isLocked: nextStatus }));
    showToast(
      nextStatus
        ? `Đã khóa tài khoản người dùng ${userState.name}!`
        : `Đã mở khóa tài khoản người dùng ${userState.name}!`
    );
  };

  // 2. Thao tác Cập nhật thanh toán
  const handleTogglePayment = () => {
    const nextPayment = userState.thanh_toan === "yes" ? "no" : "yes";
    setUserState((prev) => ({ ...prev, thanh_toan: nextPayment }));
    showToast(
      nextPayment === "yes"
        ? `Đã cập nhật trạng thái: ĐÃ THANH TOÁN`
        : `Đã cập nhật trạng thái: CHƯA THANH TOÁN`
    );
  };

  // 3. Đặt lại mật khẩu
  const handleConfirmResetPassword = () => {
    setIsResetPasswordModalOpen(false);
    showToast(`Đã gửi liên kết đặt lại mật khẩu về email: ${userState.email}`);
  };

  const isPaid = userState.thanh_toan === "yes";
  const isLandlord = userState.role === "LANDLORD";

  // Mock hóa đơn gần nhất cho Tenant
  const mockInvoices = [
    {
      id: "INV-2026-03",
      month: "Tháng 03/2026",
      amount: "3.067.500 đ",
      dueDate: "05/03/2026",
      status: isPaid ? "PAID" : "UNPAID",
    },
    {
      id: "INV-2026-02",
      month: "Tháng 02/2026",
      amount: "2.950.000 đ",
      dueDate: "05/02/2026",
      status: "PAID",
    },
    {
      id: "INV-2026-01",
      month: "Tháng 01/2026",
      amount: "2.850.000 đ",
      dueDate: "05/01/2026",
      status: "PAID",
    },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* ── BREADCRUMB ĐIỀU HƯỚNG ── */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="flex items-center gap-2 text-xs sm:text-sm text-neutral-500 dark:text-neutral-400">
          <Link
            to="/admin/dashboard"
            className="hover:text-neutral-900 dark:hover:text-white transition"
          >
            Trang quản trị
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link
            to="/admin/usersmanage"
            className="hover:text-neutral-900 dark:hover:text-white transition"
          >
            Quản lý người dùng
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="font-semibold text-neutral-900 dark:text-white">
            {userState.name}
          </span>
        </div>

        <button
          type="button"
          onClick={() => navigate("/admin/usersmanage")}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-700 transition shadow-xs cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Về danh sách người dùng</span>
        </button>
      </div>

      {/* ── THÔNG BÁO TOAST THAO TÁC ADMIN ── */}
      {toastMessage && (
        <div className="flex items-center justify-between p-3.5 rounded-xl bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900 shadow-md animate-in fade-in">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-medium">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 dark:text-emerald-600" />
            <span>{toastMessage}</span>
          </div>
          <button
            onClick={() => setToastMessage(null)}
            className="text-xs font-semibold text-neutral-400 hover:underline cursor-pointer"
          >
            Đóng
          </button>
        </div>
      )}

      {/* ── PROFILE HERO TÁI SỬ DỤNG ── */}
      <ProfileHero
        name={userState.name}
        roleLabel={isLandlord ? "Chủ trọ" : "Khách thuê"}
        businessName={
          isLandlord ? "Chủ nhà trọ đối tác TrọHub" : `Phòng ở: ${userState.room_number}`
        }
        email={userState.email}
        phone={userState.phone}
        address={userState.address}
        partnerBadge={isLandlord ? "Đối tác Chủ trọ" : "Khách thuê hệ thống"}
        roleBadge={
          <div className="flex items-center gap-2">
            <span
              className={`rounded-md px-2 py-0.5 text-xs font-bold ${
                isLandlord
                  ? "bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300"
                  : "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300"
              }`}
            >
              {isLandlord ? "Chủ trọ (LANDLORD)" : "Khách thuê (TENANT)"}
            </span>

            {/* Badge Trạng thái tài khoản */}
            <span
              className={`rounded-md px-2 py-0.5 text-xs font-bold border ${
                userState.isLocked
                  ? "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950 dark:text-rose-400 dark:border-rose-900"
                  : "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-400 dark:border-emerald-900"
              }`}
            >
              {userState.isLocked ? "Tài khoản bị khóa" : "Đang hoạt động"}
            </span>

            {/* Badge Thanh toán */}
            <span
              className={`rounded-md px-2 py-0.5 text-xs font-bold border ${
                isPaid
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-400"
                  : "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950 dark:text-rose-400"
              }`}
            >
              {isPaid ? "Đã thanh toán" : "Chưa thanh toán"}
            </span>
          </div>
        }
        actions={
          <>
            {/* Nút cập nhật thanh toán */}
            <button
              type="button"
              onClick={handleTogglePayment}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-700 transition cursor-pointer"
            >
              {isPaid ? <XCircle className="w-4 h-4 text-rose-500" /> : <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
              <span>{isPaid ? "Đổi sang: Chưa thanh toán" : "Đổi sang: Đã thanh toán"}</span>
            </button>

            {/* Nút Đặt lại mật khẩu */}
            <button
              type="button"
              onClick={() => setIsResetPasswordModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-700 transition cursor-pointer"
            >
              <KeyRound className="w-4 h-4 text-amber-500" />
              <span>Reset mật khẩu</span>
            </button>

            {/* Nút Khóa / Mở khóa */}
            <button
              type="button"
              onClick={handleToggleLock}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-xl text-white transition cursor-pointer ${
                userState.isLocked
                  ? "bg-emerald-600 hover:bg-emerald-700"
                  : "bg-rose-600 hover:bg-rose-700"
              }`}
            >
              {userState.isLocked ? (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  <span>Mở khóa tài khoản</span>
                </>
              ) : (
                <>
                  <ShieldAlert className="w-4 h-4" />
                  <span>Khóa tài khoản</span>
                </>
              )}
            </button>
          </>
        }
        metrics={
          <>
            <div className="p-3 rounded-xl bg-neutral-50 dark:bg-neutral-800/50 text-center sm:text-left">
              <span className="text-[11px] font-medium text-neutral-500 dark:text-neutral-400 block">
                {isLandlord ? "Cơ sở trọ quản lý" : "Phòng đang ở"}
              </span>
              <span className="text-base font-bold text-neutral-950 dark:text-white truncate block">
                {userState.room_number || "Chưa xếp phòng"}
              </span>
            </div>

            <div className="p-3 rounded-xl bg-neutral-50 dark:bg-neutral-800/50 text-center sm:text-left">
              <span className="text-[11px] font-medium text-neutral-500 dark:text-neutral-400 block">
                Tình trạng hóa đơn
              </span>
              <span
                className={`text-base font-bold ${
                  isPaid ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"
                }`}
              >
                {isPaid ? "Đã thanh toán" : "Chưa thanh toán"}
              </span>
            </div>

            <div className="p-3 rounded-xl bg-neutral-50 dark:bg-neutral-800/50 text-center sm:text-left">
              <span className="text-[11px] font-medium text-neutral-500 dark:text-neutral-400 block">
                Ngày tham gia
              </span>
              <span className="text-base font-bold text-neutral-950 dark:text-white">
                {userState.date_in}
              </span>
            </div>

            <div className="p-3 rounded-xl bg-neutral-50 dark:bg-neutral-800/50 text-center sm:text-left">
              <span className="text-[11px] font-medium text-neutral-500 dark:text-neutral-400 block">
                Trạng thái tài khoản
              </span>
              <span
                className={`text-base font-bold ${
                  userState.isLocked ? "text-rose-600" : "text-emerald-600"
                }`}
              >
                {userState.isLocked ? "Đã khóa" : "Hoạt động"}
              </span>
            </div>
          </>
        }
      />

      {/* ── TABS NAVIGATION (GỌN GÀNG CHO ADMIN) ── */}
      <div className="flex items-center gap-1.5 p-1.5 bg-neutral-100/90 dark:bg-neutral-900 rounded-2xl border border-neutral-200/80 dark:border-neutral-800">
        <button
          type="button"
          onClick={() => setActiveTab("info")}
          className={`flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl transition cursor-pointer ${
            activeTab === "info"
              ? "bg-white dark:bg-neutral-800 text-neutral-950 dark:text-white shadow-xs"
              : "text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white"
          }`}
        >
          <User className="w-4 h-4" />
          <span>Hồ sơ & Định danh</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("residence")}
          className={`flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl transition cursor-pointer ${
            activeTab === "residence"
              ? "bg-white dark:bg-neutral-800 text-neutral-950 dark:text-white shadow-xs"
              : "text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white"
          }`}
        >
          <Home className="w-4 h-4" />
          <span>{isLandlord ? "Cơ sở nhà trọ" : "Thông tin phòng & Hợp đồng"}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("invoices")}
          className={`flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl transition cursor-pointer ${
            activeTab === "invoices"
              ? "bg-white dark:bg-neutral-800 text-neutral-950 dark:text-white shadow-xs"
              : "text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white"
          }`}
        >
          <Receipt className="w-4 h-4" />
          <span>Lịch sử hóa đơn</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("security")}
          className={`flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl transition cursor-pointer ${
            activeTab === "security"
              ? "bg-white dark:bg-neutral-800 text-neutral-950 dark:text-white shadow-xs"
              : "text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white"
          }`}
        >
          <History className="w-4 h-4" />
          <span>Bảo mật & Nhật ký</span>
        </button>
      </div>

      {/* ================= TAB 1: THÔNG TIN ĐỊNH DANH (READ ONLY) ================= */}
      {activeTab === "info" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <IdentityInfoCard
              data={userState}
              readOnly={true}
              title="Thông tin cá nhân & định danh pháp lý"
              subtitle="Dữ liệu do người dùng đăng ký hoặc chủ trọ cập nhật trong hệ thống"
            />
          </div>

          {/* Cột phải: Thông tin hệ thống */}
          <div className="space-y-4">
            <div className="p-5 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                Thông tin hệ thống
              </h4>
              <div className="space-y-2.5 text-xs">
                <div className="flex justify-between py-1 border-b border-neutral-100 dark:border-neutral-800">
                  <span className="text-neutral-500">Mã người dùng:</span>
                  <span className="font-mono font-bold text-neutral-800 dark:text-neutral-200">
                    UID-{userState.id}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-neutral-100 dark:border-neutral-800">
                  <span className="text-neutral-500">Loại tài khoản:</span>
                  <b className="text-neutral-800 dark:text-neutral-200">{userState.role}</b>
                </div>
                <div className="flex justify-between py-1 border-b border-neutral-100 dark:border-neutral-800">
                  <span className="text-neutral-500">Tình trạng xác minh:</span>
                  <span className="font-semibold text-emerald-600">Đã xác minh CCCD</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-neutral-500">Ngày tạo tài khoản:</span>
                  <span className="font-medium">{userState.date_in}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 2: THÔNG TIN PHÒNG & HỢP ĐỒNG ================= */}
      {activeTab === "residence" && (
        <div className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-neutral-100 dark:border-neutral-800">
            <div>
              <h3 className="text-base font-bold text-neutral-950 dark:text-white">
                {isLandlord ? "Cơ sở dãy trọ quản lý" : "Hợp đồng & Phòng đang thuê"}
              </h3>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                {isLandlord
                  ? "Danh sách các cơ sở nhà trọ mà chủ trọ đang vận hành trên TrọHub"
                  : "Chi tiết vị trí phòng, cơ sở dãy trọ và thời hạn thuê phòng"}
              </p>
            </div>
          </div>

          {!isLandlord ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
              <div className="p-4 rounded-xl bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-100 dark:border-neutral-800 space-y-2">
                <span className="text-[11px] font-semibold text-neutral-500 uppercase block">
                  Phòng ở
                </span>
                <b className="text-base font-bold text-neutral-900 dark:text-white">
                  {userState.room_number || "Chưa xếp phòng"}
                </b>
                <p className="text-xs text-neutral-500">Loại: {userState.loaiphong}</p>
              </div>

              <div className="p-4 rounded-xl bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-100 dark:border-neutral-800 space-y-2">
                <span className="text-[11px] font-semibold text-neutral-500 uppercase block">
                  Thời hạn thuê
                </span>
                <b className="text-base font-bold text-neutral-900 dark:text-white">
                  01/01/2026 — 31/12/2026
                </b>
                <p className="text-xs text-emerald-600 font-semibold">Hợp đồng đang có hiệu lực</p>
              </div>

              <div className="p-4 rounded-xl bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-100 dark:border-neutral-800 space-y-2">
                <span className="text-[11px] font-semibold text-neutral-500 uppercase block">
                  Giá thuê & Tiền cọc
                </span>
                <b className="text-base font-bold text-neutral-900 dark:text-white">
                  2.500.000 đ / tháng
                </b>
                <p className="text-xs text-neutral-500">Tiền đặt cọc: 2.500.000 đ</p>
              </div>

              <div className="p-4 rounded-xl bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-100 dark:border-neutral-800 space-y-2">
                <span className="text-[11px] font-semibold text-neutral-500 uppercase block">
                  Chủ trọ quản lý
                </span>
                <b className="text-base font-bold text-neutral-900 dark:text-white">
                  Trần Thị Lan
                </b>
                <p className="text-xs text-neutral-500">Hotline: 0912 345 678</p>
              </div>
            </div>
          ) : (
            <div className="p-6 text-center text-xs text-neutral-500">
              Chủ trọ đang quản lý {userState.room_number || "3 dãy trọ"} với tổng số 48 phòng.
            </div>
          )}
        </div>
      )}

      {/* ================= TAB 3: LỊCH SỬ HÓA ĐƠN ================= */}
      {activeTab === "invoices" && (
        <div className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-neutral-100 dark:border-neutral-800">
            <div>
              <h3 className="text-base font-bold text-neutral-950 dark:text-white">
                Lịch sử hóa đơn tiền phòng & dịch vụ
              </h3>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                Theo dõi tình trạng thanh toán các kỳ hóa đơn
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-neutral-200 dark:border-neutral-700 text-neutral-500 text-[11px] uppercase tracking-wider">
                  <th className="py-2.5 px-3">Mã hóa đơn</th>
                  <th className="py-2.5 px-3">Kỳ hóa đơn</th>
                  <th className="py-2.5 px-3">Số tiền</th>
                  <th className="py-2.5 px-3">Hạn thanh toán</th>
                  <th className="py-2.5 px-3">Trạng thái</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
                {mockInvoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-neutral-50/50 dark:hover:bg-neutral-800/30">
                    <td className="py-3 px-3 font-mono font-medium">{inv.id}</td>
                    <td className="py-3 px-3 font-semibold text-neutral-900 dark:text-white">{inv.month}</td>
                    <td className="py-3 px-3 font-bold text-neutral-900 dark:text-white">{inv.amount}</td>
                    <td className="py-3 px-3 text-neutral-500">{inv.dueDate}</td>
                    <td className="py-3 px-3">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-semibold ${
                          inv.status === "PAID"
                            ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                            : "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300"
                        }`}
                      >
                        {inv.status === "PAID" ? "Đã thanh toán" : "Chưa thanh toán"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ================= TAB 4: BẢO MẬT & NHẬT KÝ ================= */}
      {activeTab === "security" && (
        <div className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 space-y-4">
          <h3 className="text-base font-bold text-neutral-950 dark:text-white pb-3 border-b border-neutral-100 dark:border-neutral-800">
            Nhật ký hoạt động & thiết bị
          </h3>
          <div className="space-y-3 text-xs">
            <div className="p-3.5 rounded-xl bg-neutral-50 dark:bg-neutral-800/40 flex items-center justify-between">
              <div>
                <b className="text-neutral-900 dark:text-white text-sm block">Đăng nhập từ Chrome trên Windows</b>
                <span className="text-neutral-500">IP: 113.185.42.102 — Ninh Kiều, Cần Thơ</span>
              </div>
              <span className="text-neutral-400">10 phút trước</span>
            </div>
            <div className="p-3.5 rounded-xl bg-neutral-50 dark:bg-neutral-800/40 flex items-center justify-between">
              <div>
                <b className="text-neutral-900 dark:text-white text-sm block">Đăng nhập từ Mobile App iPhone</b>
                <span className="text-neutral-500">IP: 14.241.230.15 — Cần Thơ</span>
              </div>
              <span className="text-neutral-400">2 ngày trước</span>
            </div>
          </div>
        </div>
      )}

      {/* ── MODAL XÁC NHẬN ĐẶT LẠI MẬT KHẨU ── */}
      <Modal
        isOpen={isResetPasswordModalOpen}
        onClose={() => setIsResetPasswordModalOpen(false)}
        title="Xác nhận đặt lại mật khẩu"
        description={`Bạn có chắc chắn muốn đặt lại mật khẩu cho tài khoản ${userState.name}?`}
        maxWidth="max-w-md"
        footer={
          <div className="flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setIsResetPasswordModalOpen(false)}
              className="px-3.5 py-2 text-xs font-semibold rounded-xl border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="button"
              onClick={handleConfirmResetPassword}
              className="px-4 py-2 text-xs font-semibold rounded-xl bg-amber-600 hover:bg-amber-700 text-white transition cursor-pointer"
            >
              Gửi email đặt lại mật khẩu
            </button>
          </div>
        }
      >
        <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
          Hệ thống sẽ tạo mã khôi phục ngẫu nhiên và gửi hướng dẫn thiết lập mật khẩu mới về địa chỉ email <b>{userState.email}</b> của người dùng.
        </p>
      </Modal>
    </div>
  );
}
