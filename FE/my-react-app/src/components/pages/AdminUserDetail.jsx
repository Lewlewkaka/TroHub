import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  ArrowLeft,
  ChevronRight,
  ShieldAlert,
  ShieldCheck,
  CheckCircle2,
  KeyRound,
  Home,
  Receipt,
  User,
  Loader2,
} from "lucide-react";
import ProfileHero from "../ui/ProfileHero";
import IdentityInfoCard from "../ui/IdentityInfoCard";
import Modal from "../ui/Modal";

// ─── FORMAT HELPERS ──────────────────────────────
const fmtDate = (iso) =>
  iso ? new Date(iso).toLocaleDateString("vi-VN") : "—";

const fmtMoney = (n) =>
  n != null ? new Intl.NumberFormat("vi-VN").format(n) + " đ" : "—";

const fmtMonth = (m) => {
  if (!m) return "—";
  const [y, mo] = m.split("-");
  return `Tháng ${mo}/${y}`;
};

export default function AdminUserDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  // ─── STATE ───────────────────────────────────
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("info");
  const [isResetPasswordModalOpen, setIsResetPasswordModalOpen] =
    useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // ─── FETCH DETAIL ────────────────────────────
  useEffect(() => {
    const token = JSON.parse(localStorage.getItem("trohub_user"))?.access_token;
    if (!token || !id) {
      setLoading(false);
      return;
    }

    setLoading(true);
    fetch(`http://localhost:8000/admin/user/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((data) => setDetail(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  // ─── DERIVED ─────────────────────────────────
  const user = detail?.user || {};
  const contract = detail?.contract;
  const houses = detail?.houses || [];
  const invoices = detail?.invoices || [];

  const isLandlord = user.role === "LANDLORD";
  const isLocked = user.status === "SUSPENDED" || user.status === "BANNED";
  const isPaid = detail?.paymentStatus === "PAID";

  const roomDisplay = isLandlord
    ? `${houses.length} dãy trọ`
    : contract?.room?.name || "Chưa xếp phòng";

  // ─── HANDLERS ────────────────────────────────
  const handleToggleLock = async () => {
    const token = JSON.parse(localStorage.getItem("trohub_user"))?.access_token;
    const newStatus = isLocked ? "ACTIVE" : "SUSPENDED";

    try {
      const res = await fetch(`http://localhost:8000/admin/user/${id}/status`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      setDetail((prev) => ({
        ...prev,
        user: { ...prev.user, status: newStatus },
      }));

      showToast(
        newStatus === "SUSPENDED"
          ? `Đã khóa tài khoản ${user.name}!`
          : `Đã mở khóa tài khoản ${user.name}!`,
      );
    } catch (err) {
      showToast(`Lỗi: ${err.message}`);
    }
  };

  const handleConfirmResetPassword = () => {
    setIsResetPasswordModalOpen(false);
    showToast(`Đã gửi liên kết đặt lại mật khẩu về email: ${user.email}`);
    // TODO: gọi API POST /admin/user/{id}/reset-password
  };

  // ─── LOADING / ERROR / EMPTY ─────────────────
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-20">
        <Loader2 className="w-8 h-8 text-blue-500 animate-spin mb-3" />
        <p className="text-xs text-neutral-500">Đang tải hồ sơ...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-10 text-center space-y-3">
        <p className="text-sm text-rose-600 font-semibold">Lỗi: {error}</p>
        <button
          onClick={() => navigate("/admin/usersmanage")}
          className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
        >
          ← Về danh sách người dùng
        </button>
      </div>
    );
  }

  if (!detail) {
    return (
      <div className="p-10 text-center">
        <p className="text-sm text-neutral-500">Không tìm thấy người dùng</p>
      </div>
    );
  }

  // ─── MAIN RENDER ─────────────────────────────
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* BREADCRUMB */}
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
            {user.name}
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

      {/* TOAST */}
      {toastMessage && (
        <div className="flex items-center justify-between p-3.5 rounded-xl bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900 shadow-md">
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

      {/* PROFILE HERO */}
      <ProfileHero
        name={user.name}
        roleLabel={isLandlord ? "Chủ trọ" : "Khách thuê"}
        businessName={
          isLandlord ? "Chủ nhà trọ đối tác TrọHub" : `Phòng ở: ${roomDisplay}`
        }
        email={user.email}
        phone={user.phone}
        address={user.address || "—"}
        partnerBadge={isLandlord ? "Đối tác Chủ trọ" : "Khách thuê hệ thống"}
        avatar={user.avatar}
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

            <span
              className={`rounded-md px-2 py-0.5 text-xs font-bold border ${
                isLocked
                  ? "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950 dark:text-rose-400 dark:border-rose-900"
                  : "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-400 dark:border-emerald-900"
              }`}
            >
              {user.status === "BANNED"
                ? "Bị ban"
                : user.status === "SUSPENDED"
                  ? "Tạm khóa"
                  : "Đang hoạt động"}
            </span>

            {!isLandlord && (
              <span
                className={`rounded-md px-2 py-0.5 text-xs font-bold border ${
                  isPaid
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-400"
                    : "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950 dark:text-rose-400"
                }`}
              >
                {isPaid ? "Đã thanh toán" : "Chưa thanh toán"}
              </span>
            )}
          </div>
        }
        actions={
          <>
            <button
              type="button"
              onClick={() => setIsResetPasswordModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-700 transition cursor-pointer"
            >
              <KeyRound className="w-4 h-4 text-amber-500" />
              <span>Reset mật khẩu</span>
            </button>

            <button
              type="button"
              onClick={handleToggleLock}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-xl text-white transition cursor-pointer ${
                isLocked
                  ? "bg-emerald-600 hover:bg-emerald-700"
                  : "bg-rose-600 hover:bg-rose-700"
              }`}
            >
              {isLocked ? (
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
                {roomDisplay}
              </span>
            </div>

            {!isLandlord && (
              <div className="p-3 rounded-xl bg-neutral-50 dark:bg-neutral-800/50 text-center sm:text-left">
                <span className="text-[11px] font-medium text-neutral-500 dark:text-neutral-400 block">
                  Tình trạng hóa đơn
                </span>
                <span
                  className={`text-base font-bold ${
                    isPaid
                      ? "text-emerald-600 dark:text-emerald-400"
                      : "text-rose-600 dark:text-rose-400"
                  }`}
                >
                  {isPaid ? "Đã thanh toán" : "Chưa thanh toán"}
                </span>
              </div>
            )}

            <div className="p-3 rounded-xl bg-neutral-50 dark:bg-neutral-800/50 text-center sm:text-left">
              <span className="text-[11px] font-medium text-neutral-500 dark:text-neutral-400 block">
                Ngày tham gia
              </span>
              <span className="text-base font-bold text-neutral-950 dark:text-white">
                {fmtDate(user.createdAt)}
              </span>
            </div>

            <div className="p-3 rounded-xl bg-neutral-50 dark:bg-neutral-800/50 text-center sm:text-left">
              <span className="text-[11px] font-medium text-neutral-500 dark:text-neutral-400 block">
                Trạng thái tài khoản
              </span>
              <span
                className={`text-base font-bold ${
                  isLocked ? "text-rose-600" : "text-emerald-600"
                }`}
              >
                {isLocked
                  ? user.status === "BANNED"
                    ? "Bị ban"
                    : "Đã khóa"
                  : "Hoạt động"}
              </span>
            </div>
          </>
        }
      />

      {/* TABS */}
      <div className="flex items-center gap-1.5 p-1.5 bg-neutral-100/90 dark:bg-neutral-900 rounded-2xl border border-neutral-200/80 dark:border-neutral-800">
        {[
          { id: "info", icon: User, label: "Hồ sơ & Định danh" },
          {
            id: "residence",
            icon: Home,
            label: isLandlord ? "Cơ sở nhà trọ" : "Phòng & Hợp đồng",
          },
          { id: "invoices", icon: Receipt, label: "Lịch sử hóa đơn" },
        ].map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl transition cursor-pointer ${
                active
                  ? "bg-white dark:bg-neutral-800 text-neutral-950 dark:text-white shadow-xs"
                  : "text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: INFO */}
      {activeTab === "info" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <IdentityInfoCard
              data={{
                ...user,
                cccdDate: user.cccdIssueDate,
                cccdPlace: user.cccdIssuePlace,
              }}
              readOnly={true}
              title="Thông tin cá nhân & định danh pháp lý"
              subtitle="Dữ liệu do người dùng đăng ký hoặc chủ trọ cập nhật trong hệ thống"
            />
          </div>

          <div className="space-y-4">
            <div className="p-5 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                Thông tin hệ thống
              </h4>
              <div className="space-y-2.5 text-xs">
                <div className="flex justify-between py-1 border-b border-neutral-100 dark:border-neutral-800">
                  <span className="text-neutral-500">Mã người dùng:</span>
                  <span className="font-mono font-bold text-neutral-800 dark:text-neutral-200">
                    UID-{user.id?.slice(0, 8)}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-neutral-100 dark:border-neutral-800">
                  <span className="text-neutral-500">Loại tài khoản:</span>
                  <b className="text-neutral-800 dark:text-neutral-200">
                    {user.role}
                  </b>
                </div>
                <div className="flex justify-between py-1 border-b border-neutral-100 dark:border-neutral-800">
                  <span className="text-neutral-500">Tình trạng xác minh:</span>
                  <span className="font-semibold text-emerald-600">
                    {user.cccd ? "Đã xác minh CCCD" : "Chưa xác minh"}
                  </span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-neutral-500">Ngày tạo tài khoản:</span>
                  <span className="font-medium">{fmtDate(user.createdAt)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: RESIDENCE */}
      {activeTab === "residence" && (
        <div className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 space-y-5">
          <div className="pb-3 border-b border-neutral-100 dark:border-neutral-800">
            <h3 className="text-base font-bold text-neutral-950 dark:text-white">
              {isLandlord
                ? "Cơ sở dãy trọ quản lý"
                : "Hợp đồng & Phòng đang thuê"}
            </h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              {isLandlord
                ? `${houses.length} dãy trọ đang vận hành`
                : contract
                  ? "Chi tiết hợp đồng đang có hiệu lực"
                  : "Chưa có hợp đồng nào"}
            </p>
          </div>

          {!isLandlord ? (
            contract ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
                <div className="p-4 rounded-xl bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-100 dark:border-neutral-800 space-y-2">
                  <span className="text-[11px] font-semibold text-neutral-500 uppercase block">
                    Phòng ở
                  </span>
                  <b className="text-base font-bold text-neutral-900 dark:text-white">
                    {contract.room.name}
                  </b>
                  <p className="text-xs text-neutral-500">
                    Loại: {contract.room.categoryName || "—"}
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-100 dark:border-neutral-800 space-y-2">
                  <span className="text-[11px] font-semibold text-neutral-500 uppercase block">
                    Thời hạn thuê
                  </span>
                  <b className="text-base font-bold text-neutral-900 dark:text-white">
                    {fmtDate(contract.startDate)} — {fmtDate(contract.endDate)}
                  </b>
                  <p
                    className={`text-xs font-semibold ${
                      contract.isActive
                        ? "text-emerald-600"
                        : "text-neutral-500"
                    }`}
                  >
                    {contract.isActive
                      ? "Hợp đồng đang có hiệu lực"
                      : "Hợp đồng đã hết hạn"}
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-100 dark:border-neutral-800 space-y-2">
                  <span className="text-[11px] font-semibold text-neutral-500 uppercase block">
                    Giá thuê & Tiền cọc
                  </span>
                  <b className="text-base font-bold text-neutral-900 dark:text-white">
                    {fmtMoney(contract.room.price)} / tháng
                  </b>
                  <p className="text-xs text-neutral-500">
                    Tiền đặt cọc: {fmtMoney(contract.deposit)}
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-100 dark:border-neutral-800 space-y-2">
                  <span className="text-[11px] font-semibold text-neutral-500 uppercase block">
                    Chủ trọ quản lý
                  </span>
                  <b className="text-base font-bold text-neutral-900 dark:text-white">
                    {contract.house.landlord.name}
                  </b>
                  <p className="text-xs text-neutral-500">
                    Hotline: {contract.house.landlord.phone}
                  </p>
                </div>

                <div className="sm:col-span-2 p-4 rounded-xl bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-100 dark:border-neutral-800">
                  <span className="text-[11px] font-semibold text-neutral-500 uppercase block mb-1">
                    Địa chỉ nhà trọ
                  </span>
                  <p className="text-sm text-neutral-800 dark:text-neutral-200">
                    <b>{contract.house.name}</b> — {contract.house.address}
                  </p>
                </div>
              </div>
            ) : (
              <div className="p-6 text-center text-xs text-neutral-500">
                Người dùng này chưa có hợp đồng đang hoạt động.
              </div>
            )
          ) : houses.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {houses.map((h) => (
                <div
                  key={h.id}
                  className="p-4 rounded-xl bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-100 dark:border-neutral-800 space-y-2"
                >
                  <b className="text-sm font-bold text-neutral-900 dark:text-white block">
                    {h.name}
                  </b>
                  <p className="text-xs text-neutral-500 line-clamp-2">
                    {h.address}
                  </p>
                  <div className="flex items-center justify-between pt-2 border-t border-neutral-100 dark:border-neutral-800">
                    <span className="text-[11px] text-neutral-500">
                      Số phòng
                    </span>
                    <span className="text-sm font-bold text-neutral-950 dark:text-white">
                      {h.roomCount} phòng
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-6 text-center text-xs text-neutral-500">
              Chủ trọ chưa có dãy trọ nào.
            </div>
          )}
        </div>
      )}

      {/* TAB 3: INVOICES */}
      {activeTab === "invoices" && (
        <div className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 space-y-4">
          <div className="pb-3 border-b border-neutral-100 dark:border-neutral-800">
            <h3 className="text-base font-bold text-neutral-950 dark:text-white">
              Lịch sử hóa đơn ({invoices.length})
            </h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Theo dõi tình trạng thanh toán các kỳ hóa đơn
            </p>
          </div>

          {invoices.length === 0 ? (
            <div className="p-6 text-center text-xs text-neutral-500">
              {isLandlord
                ? "Chủ trọ không có hóa đơn thuê."
                : "Chưa có hóa đơn nào."}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-neutral-200 dark:border-neutral-700 text-neutral-500 text-[11px] uppercase tracking-wider">
                    <th className="py-2.5 px-3">Mã hóa đơn</th>
                    <th className="py-2.5 px-3">Kỳ hóa đơn</th>
                    <th className="py-2.5 px-3">Tổng tiền</th>
                    <th className="py-2.5 px-3">Đã trả</th>
                    <th className="py-2.5 px-3">Trạng thái</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
                  {invoices.map((inv) => (
                    <tr
                      key={inv.id}
                      className="hover:bg-neutral-50/50 dark:hover:bg-neutral-800/30"
                    >
                      <td className="py-3 px-3 font-mono font-medium text-[11px]">
                        {inv.id.slice(0, 8)}
                      </td>
                      <td className="py-3 px-3 font-semibold text-neutral-900 dark:text-white">
                        {fmtMonth(inv.billingMonth)}
                      </td>
                      <td className="py-3 px-3 font-bold text-neutral-900 dark:text-white">
                        {fmtMoney(inv.totalAmount)}
                      </td>
                      <td className="py-3 px-3 text-neutral-600 dark:text-neutral-300">
                        {fmtMoney(inv.amountPaid)}
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-semibold ${
                            inv.status === "PAID"
                              ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                              : inv.status === "PARTIAL"
                                ? "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                                : "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300"
                          }`}
                        >
                          {inv.status === "PAID"
                            ? "Đã thanh toán"
                            : inv.status === "PARTIAL"
                              ? "Trả 1 phần"
                              : "Chưa thanh toán"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* MODAL RESET PASSWORD */}
      <Modal
        isOpen={isResetPasswordModalOpen}
        onClose={() => setIsResetPasswordModalOpen(false)}
        title="Xác nhận đặt lại mật khẩu"
        description={`Bạn có chắc chắn muốn đặt lại mật khẩu cho tài khoản ${user.name}?`}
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
          Hệ thống sẽ tạo mã khôi phục ngẫu nhiên và gửi hướng dẫn thiết lập mật
          khẩu mới về địa chỉ email <b>{user.email}</b> của người dùng.
        </p>
      </Modal>
    </div>
  );
}
