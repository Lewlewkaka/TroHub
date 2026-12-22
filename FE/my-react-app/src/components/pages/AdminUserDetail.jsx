import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  ArrowLeft,
  ChevronRight,
  ShieldAlert,
  ShieldCheck,
  CheckCircle2,
  Home,
  Receipt,
  User,
  Loader2,
} from "lucide-react";
import ProfileHero from "../ui/ProfileHero";
import IdentityInfoCard from "../ui/IdentityInfoCard";
import PaymentProofButton from "../ui/PaymentProofButton";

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

  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("info");
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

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

  const user = detail?.user || {};
  const contract = detail?.contract;
  const houses = detail?.houses || [];
  const invoices = detail?.invoices || [];
  const subscription = detail?.subscription;
  const subscriptionPayments = detail?.subscriptionPayments || [];

  const isLandlord = user.role === "LANDLORD";
  const isPending = user.status === "PENDING";
  const isLocked = user.status === "SUSPENDED" || user.status === "BANNED";
  const isPaid = detail?.paymentStatus === "PAID";
  const hasNoRoom = !isLandlord && detail?.paymentStatus === "NO_ROOM";

  const statusLabel = isPending
    ? "Chờ duyệt"
    : user.status === "BANNED"
      ? "Bị ban"
      : user.status === "SUSPENDED"
        ? "Tạm khóa"
        : "Đang hoạt động";

  const roomDisplay = isLandlord
    ? `${houses.length} dãy trọ`
    : contract?.room?.name || "Chưa xếp phòng";

  const updateStatus = async (newStatus, successMessage) => {
    let token = null;
    try {
      token = JSON.parse(localStorage.getItem("trohub_user"))?.access_token;
    } catch {
      token = null;
    }
    if (!token || !id) {
      showToast("Phiên đăng nhập đã hết, vui lòng đăng nhập lại!");
      return;
    }

    try {
      const res = await fetch(`http://localhost:8000/admin/user/${id}/status`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.detail || `HTTP ${res.status}`);
      }

      setDetail((prev) => ({
        ...prev,
        user: { ...prev.user, status: newStatus },
      }));

      showToast(successMessage);
    } catch (err) {
      showToast(`Lỗi: ${err.message}`);
    }
  };

  const handleToggleLock = () => {
    const newStatus = isLocked ? "ACTIVE" : "SUSPENDED";
    updateStatus(
      newStatus,
      newStatus === "SUSPENDED"
        ? `Đã khóa tài khoản ${user.name}!`
        : `Đã mở khóa tài khoản ${user.name}!`,
    );
  };

  const handleApprove = () => {
    updateStatus("ACTIVE", `Đã duyệt tài khoản ${user.name}!`);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-20">
        <Loader2 className="w-8 h-8 text-[#61afef] animate-spin mb-3" />
        <p className="text-xs text-neutral-600 dark:text-neutral-500">Đang tải hồ sơ...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-10 text-center space-y-3">
        <p className="text-sm text-[#e06c75] font-semibold">Lỗi: {error}</p>
        <button
          onClick={() => navigate("/admin/usersmanage")}
          className="text-xs font-semibold text-[#61afef] hover:underline cursor-pointer"
        >
          ← Về danh sách người dùng
        </button>
      </div>
    );
  }

  if (!detail) {
    return (
      <div className="p-10 text-center">
        <p className="text-sm text-neutral-600 dark:text-neutral-500">Không tìm thấy người dùng</p>
      </div>
    );
  }

  return (
    <div className="w-full space-y-6">
      
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="flex items-center gap-2 text-xs sm:text-sm text-neutral-600 dark:text-neutral-400">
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
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-md border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-700 transition shadow-xs cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Về danh sách người dùng</span>
        </button>
      </div>

      
      {toastMessage && (
        <div className="flex items-center justify-between p-4 rounded-md bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900 shadow-md">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-medium">
            <CheckCircle2 className="w-5 h-5 text-[#98c379]" />
            <span>{toastMessage}</span>
          </div>
          <button
            onClick={() => setToastMessage(null)}
            className="text-xs font-semibold text-neutral-300 hover:text-white dark:text-neutral-600 dark:hover:text-neutral-900 hover:underline cursor-pointer"
          >
            Đóng
          </button>
        </div>
      )}

      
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
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`rounded-md px-2.5 py-1 text-xs font-bold ${
                isLandlord
                  ? "bg-[#c678dd]/10 text-[#c678dd]"
                  : "bg-[#61afef]/10 text-[#61afef]"
              }`}
            >
              {isLandlord ? "Chủ trọ (LANDLORD)" : "Khách thuê (TENANT)"}
            </span>

            <span
              className={`rounded-md px-2.5 py-1 text-xs font-bold border ${
                isPending
                  ? "bg-[#e5c07b]/10 text-[#e5c07b] border-[#e5c07b]/30"
                  : isLocked
                    ? "bg-[#e06c75]/10 text-[#e06c75] border-[#e06c75]/30"
                    : "bg-[#98c379]/10 text-[#98c379] border-[#98c379]/30"
              }`}
            >
              {statusLabel}
            </span>

            {!isLandlord && !hasNoRoom && (
              <span
                className={`rounded-md px-2.5 py-1 text-xs font-bold border ${
                  isPaid
                    ? "bg-[#98c379]/10 text-[#98c379] border-[#98c379]/30"
                    : "bg-[#e06c75]/10 text-[#e06c75] border-[#e06c75]/30"
                }`}
              >
                {isPaid ? "Đã thanh toán" : "Chưa thanh toán"}
              </span>
            )}
          </div>
        }
        actions={
          <>
            {isPending && (
              <button
                type="button"
                onClick={handleApprove}
                className="inline-flex items-center gap-1.5 px-4 sm:px-5 py-2.5 text-xs sm:text-sm font-semibold rounded-md text-white bg-[#98c379] hover:bg-[#98c379]/85 transition cursor-pointer shadow-xs"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Duyệt tài khoản</span>
              </button>
            )}

            {!isPending && (
              <button
                type="button"
                onClick={handleToggleLock}
                className={`inline-flex items-center gap-1.5 px-4 sm:px-5 py-2.5 text-xs sm:text-sm font-semibold rounded-md text-white transition cursor-pointer shadow-xs ${
                  isLocked
                    ? "bg-neutral-900 text-white hover:bg-neutral-800 dark:border dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100 dark:hover:bg-neutral-700"
                    : "bg-[#e06c75] hover:bg-[#e06c75]/85"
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
            )}
          </>
        }
        metrics={
          <>
            <div className="p-3.5 sm:p-4 rounded-md bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-100 dark:border-neutral-800/80 text-center sm:text-left transition hover:bg-neutral-100/70 dark:hover:bg-neutral-800">
              <span className="text-[11px] sm:text-xs font-medium text-neutral-600 dark:text-neutral-400 block">
                {isLandlord ? "Cơ sở trọ quản lý" : "Phòng đang ở"}
              </span>
              <span className="text-base sm:text-lg font-bold text-neutral-950 dark:text-white truncate block">
                {roomDisplay}
              </span>
            </div>

            {!isLandlord && !hasNoRoom && (
              <div className="p-3.5 sm:p-4 rounded-md bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-100 dark:border-neutral-800/80 text-center sm:text-left transition hover:bg-neutral-100/70 dark:hover:bg-neutral-800">
                <span className="text-[11px] sm:text-xs font-medium text-neutral-600 dark:text-neutral-400 block">
                  Tình trạng hóa đơn
                </span>
                <span
                  className={`text-base sm:text-lg font-bold ${
                    isPaid
                      ? "text-[#98c379]"
                      : "text-[#e06c75]"
                  }`}
                >
                  {isPaid ? "Đã thanh toán" : "Chưa thanh toán"}
                </span>
              </div>
            )}

            <div className="p-3.5 sm:p-4 rounded-md bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-100 dark:border-neutral-800/80 text-center sm:text-left transition hover:bg-neutral-100/70 dark:hover:bg-neutral-800">
              <span className="text-[11px] sm:text-xs font-medium text-neutral-600 dark:text-neutral-400 block">
                Ngày tham gia
              </span>
              <span className="text-base sm:text-lg font-bold text-neutral-950 dark:text-white">
                {fmtDate(user.createdAt)}
              </span>
            </div>

            <div className="p-3.5 sm:p-4 rounded-md bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-100 dark:border-neutral-800/80 text-center sm:text-left transition hover:bg-neutral-100/70 dark:hover:bg-neutral-800">
              <span className="text-[11px] sm:text-xs font-medium text-neutral-600 dark:text-neutral-400 block">
                Trạng thái tài khoản
              </span>
              <span
                className={`text-base sm:text-lg font-bold ${
                  isPending
                    ? "text-[#e5c07b]"
                    : isLocked
                      ? "text-[#e06c75]"
                      : "text-[#98c379]"
                }`}
              >
                {isPending
                  ? "Chờ duyệt"
                  : isLocked
                    ? user.status === "BANNED"
                      ? "Bị ban"
                      : "Đã khóa"
                    : "Hoạt động"}
              </span>
            </div>
          </>
        }
      />

      
      <div className="flex items-center gap-2 p-2 bg-neutral-100/90 dark:bg-neutral-900 rounded-md border border-neutral-200/80 dark:border-neutral-800 overflow-x-auto scrollbar-hide">
        {[
          { id: "info", icon: User, label: "Hồ sơ & Định danh" },
          {
            id: "residence",
            icon: Home,
            label: isLandlord ? "Cơ sở nhà trọ" : "Phòng & Hợp đồng",
          },
          { id: "invoices", icon: Receipt, label: isLandlord ? "Thanh toán gói cước" : "Lịch sử hóa đơn" },
        ].map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`flex items-center gap-2 px-4 sm:px-5 py-2.5 text-xs sm:text-sm font-semibold rounded-md transition cursor-pointer whitespace-nowrap ${
                active
                  ? "bg-white dark:bg-neutral-800 text-neutral-950 dark:text-white shadow-xs"
                  : "text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white hover:bg-white/60 dark:hover:bg-neutral-800/50"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      
      {activeTab === "info" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 xl:grid-cols-12 gap-6">
          <div className="lg:col-span-2 xl:col-span-8">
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

          <div className="lg:col-span-1 xl:col-span-4 space-y-4">
            <div className="p-6 rounded-md bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 space-y-4 shadow-xs">
              <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
                Thông tin hệ thống
              </h4>
              <div className="space-y-3 text-xs sm:text-sm">
                <div className="flex justify-between items-center py-1.5 border-b border-neutral-100 dark:border-neutral-800">
                  <span className="text-neutral-600 dark:text-neutral-500">Mã người dùng:</span>
                  <span className="font-mono font-bold text-neutral-800 dark:text-neutral-200">
                    UID-{user.id?.slice(0, 8)}
                  </span>
                </div>
                <div className="flex justify-between items-center py-1.5 border-b border-neutral-100 dark:border-neutral-800">
                  <span className="text-neutral-600 dark:text-neutral-500">Loại tài khoản:</span>
                  <b className="text-neutral-800 dark:text-neutral-200">
                    {user.role}
                  </b>
                </div>
                <div className="flex justify-between items-center py-1.5 border-b border-neutral-100 dark:border-neutral-800">
                  <span className="text-neutral-600 dark:text-neutral-500">Tình trạng xác minh:</span>
                  <span
                    className={`font-semibold ${
                      user.cccd ? "text-[#98c379]" : "text-[#e5c07b]"
                    }`}
                  >
                    {user.cccd ? "Đã xác minh CCCD" : "Chưa xác minh"}
                  </span>
                </div>
                <div className="flex justify-between items-center py-1.5">
                  <span className="text-neutral-600 dark:text-neutral-500">Ngày tạo tài khoản:</span>
                  <span className="font-medium text-neutral-800 dark:text-neutral-200">
                    {fmtDate(user.createdAt)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      
      {activeTab === "residence" && (
        <div className="w-full p-6 sm:p-7 rounded-md bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 space-y-6 shadow-xs">
          <div className="pb-4 border-b border-neutral-100 dark:border-neutral-800">
            <h3 className="text-base sm:text-lg font-bold text-neutral-950 dark:text-white">
              {isLandlord
                ? "Cơ sở dãy trọ quản lý"
                : "Hợp đồng & Phòng đang thuê"}
            </h3>
            <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400">
              {isLandlord
                ? `${houses.length} dãy trọ đang vận hành`
                : contract
                  ? "Chi tiết hợp đồng đang có hiệu lực"
                  : "Chưa có hợp đồng nào"}
            </p>
          </div>

          {!isLandlord ? (
            contract ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 text-xs sm:text-sm">
                <div className="p-4 sm:p-5 rounded-md bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-100 dark:border-neutral-800 space-y-2">
                  <span className="text-[11px] font-semibold text-neutral-600 dark:text-neutral-500 uppercase block">
                    Phòng ở
                  </span>
                  <b className="text-base sm:text-lg font-bold text-neutral-900 dark:text-white block">
                    {contract.room.name}
                  </b>
                  <p className="text-xs text-neutral-600 dark:text-neutral-500">
                    Loại: {contract.room.categoryName || "—"}
                  </p>
                </div>

                <div className="p-4 sm:p-5 rounded-md bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-100 dark:border-neutral-800 space-y-2">
                  <span className="text-[11px] font-semibold text-neutral-600 dark:text-neutral-500 uppercase block">
                    Thời hạn thuê
                  </span>
                  <b className="text-base sm:text-lg font-bold text-neutral-900 dark:text-white block">
                    {fmtDate(contract.startDate)} — {fmtDate(contract.endDate)}
                  </b>
                  <p
                    className={`text-xs font-semibold ${
                      contract.isActive
                        ? "text-[#98c379]"
                        : "text-neutral-600 dark:text-neutral-500"
                    }`}
                  >
                    {contract.isActive
                      ? "Hợp đồng đang có hiệu lực"
                      : "Hợp đồng đã hết hạn"}
                  </p>
                </div>

                <div className="p-4 sm:p-5 rounded-md bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-100 dark:border-neutral-800 space-y-2">
                  <span className="text-[11px] font-semibold text-neutral-600 dark:text-neutral-500 uppercase block">
                    Giá thuê & Tiền cọc
                  </span>
                  <b className="text-base sm:text-lg font-bold text-neutral-900 dark:text-white block">
                    {fmtMoney(contract.room.price)} / tháng
                  </b>
                  <p className="text-xs text-neutral-600 dark:text-neutral-500">
                    Tiền đặt cọc: {fmtMoney(contract.deposit)}
                  </p>
                </div>

                <div className="p-4 sm:p-5 rounded-md bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-100 dark:border-neutral-800 space-y-2">
                  <span className="text-[11px] font-semibold text-neutral-600 dark:text-neutral-500 uppercase block">
                    Chủ trọ quản lý
                  </span>
                  <b className="text-base sm:text-lg font-bold text-neutral-900 dark:text-white block">
                    {contract.house.landlord.name}
                  </b>
                  <p className="text-xs text-neutral-600 dark:text-neutral-500">
                    Hotline: {contract.house.landlord.phone}
                  </p>
                </div>

                <div className="sm:col-span-2 lg:col-span-2 p-4 sm:p-5 rounded-md bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-100 dark:border-neutral-800">
                  <span className="text-[11px] font-semibold text-neutral-600 dark:text-neutral-500 uppercase block mb-1">
                    Địa chỉ nhà trọ
                  </span>
                  <p className="text-sm sm:text-base text-neutral-800 dark:text-neutral-200">
                    <b>{contract.house.name}</b> — {contract.house.address}
                  </p>
                </div>
              </div>
            ) : (
              <div className="p-8 text-center text-xs sm:text-sm text-neutral-600 dark:text-neutral-500">
                Người dùng này chưa có hợp đồng đang hoạt động.
              </div>
            )
          ) : houses.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
              {houses.map((h) => (
                <div
                  key={h.id}
                  className="p-5 rounded-md bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-100 dark:border-neutral-800 space-y-2 hover:bg-neutral-100/60 dark:hover:bg-neutral-800 transition"
                >
                  <b className="text-sm sm:text-base font-bold text-neutral-900 dark:text-white block">
                    {h.name}
                  </b>
                  <p className="text-xs text-neutral-600 dark:text-neutral-500 line-clamp-2">
                    {h.address}
                  </p>
                  <div className="flex items-center justify-between pt-3 border-t border-neutral-100 dark:border-neutral-800">
                    <span className="text-[11px] text-neutral-600 dark:text-neutral-500">
                      Số phòng
                    </span>
                    <span className="text-sm sm:text-base font-bold text-neutral-950 dark:text-white">
                      {h.roomCount} phòng
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center text-xs sm:text-sm text-neutral-600 dark:text-neutral-500">
              Chủ trọ chưa có dãy trọ nào.
            </div>
          )}
        </div>
      )}

      
      {activeTab === "invoices" && (
        <div className="w-full p-6 sm:p-7 rounded-md bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 space-y-4 shadow-xs">
          <div className="pb-4 border-b border-neutral-100 dark:border-neutral-800">
            <h3 className="text-base sm:text-lg font-bold text-neutral-950 dark:text-white">
              {isLandlord
                ? `Lịch sử thanh toán gói cước (${subscriptionPayments.length})`
                : `Lịch sử hóa đơn (${invoices.length})`}
            </h3>
            <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400">
              {isLandlord
                ? "Theo dõi các giao dịch thanh toán gói dịch vụ của chủ trọ"
                : "Theo dõi tình trạng thanh toán các kỳ hóa đơn"}
            </p>
          </div>

          {isLandlord &&
            (subscription ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs sm:text-sm">
                <div className="p-4 rounded-md bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-100 dark:border-neutral-800">
                  <span className="text-[11px] font-semibold text-neutral-600 dark:text-neutral-500 uppercase block">
                    Gói hiện tại
                  </span>
                  <b className="text-sm sm:text-base font-bold text-neutral-900 dark:text-white">
                    {subscription.packageName}
                  </b>
                </div>
                <div className="p-4 rounded-md bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-100 dark:border-neutral-800">
                  <span className="text-[11px] font-semibold text-neutral-600 dark:text-neutral-500 uppercase block">
                    Hiệu lực
                  </span>
                  <b className="text-sm sm:text-base font-bold text-neutral-900 dark:text-white">
                    {fmtDate(subscription.startDate)} — {fmtDate(subscription.endDate)}
                  </b>
                </div>
                <div className="p-4 rounded-md bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-100 dark:border-neutral-800">
                  <span className="text-[11px] font-semibold text-neutral-600 dark:text-neutral-500 uppercase block">
                    Giá gói
                  </span>
                  <b className="text-sm sm:text-base font-bold text-neutral-900 dark:text-white">
                    {fmtMoney(subscription.price)}
                  </b>
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-md bg-[#e5c07b]/10 border border-[#e5c07b]/30 text-xs sm:text-sm font-medium text-[#9a6700] dark:text-[#e5c07b]">
                Chủ trọ chưa đăng ký gói dịch vụ nào.
              </div>
            ))}

          {isLandlord ? (
            subscriptionPayments.length === 0 ? (
              <div className="p-8 text-center text-xs sm:text-sm text-neutral-600 dark:text-neutral-500">
                Chủ trọ chưa có giao dịch thanh toán gói cước.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-500 text-[11px] uppercase tracking-wider">
                      <th className="py-3 px-4">Mã giao dịch</th>
                      <th className="py-3 px-4">Ngày thanh toán</th>
                      <th className="py-3 px-4">Gói cước</th>
                      <th className="py-3 px-4">Số tiền</th>
                      <th className="py-3 px-4">Phương thức</th>
                      <th className="py-3 px-4">Minh chứng</th>
                      <th className="py-3 px-4">Trạng thái</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
                    {subscriptionPayments.map((payment) => (
                      <tr
                        key={payment.id}
                        className="hover:bg-neutral-50/50 dark:hover:bg-neutral-800/30 transition"
                      >
                        <td className="py-3.5 px-4 font-mono font-medium text-[11px]">
                          {payment.id.slice(0, 8)}
                        </td>
                        <td className="py-3.5 px-4 font-semibold text-neutral-900 dark:text-white">
                          {fmtDate(payment.paymentDate)}
                        </td>
                        <td className="py-3.5 px-4 text-neutral-700 dark:text-neutral-300">
                          {payment.packageName || "—"}
                        </td>
                        <td className="py-3.5 px-4 font-bold text-neutral-900 dark:text-white">
                          {fmtMoney(payment.amount)}
                        </td>
                        <td className="py-3.5 px-4 text-neutral-600 dark:text-neutral-300">
                          {payment.paymentMethod || "—"}
                        </td>
                        <td className="py-3.5 px-4">
                          {payment.proofUrl ? (
                            <PaymentProofButton url={payment.proofUrl} />
                          ) : (
                            <span className="text-neutral-400 dark:text-neutral-600">
                              —
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold ${
                              payment.status === "COMPLETED"
                                ? "bg-[#98c379]/10 text-[#98c379]"
                                : payment.status === "PENDING"
                                  ? "bg-[#e5c07b]/10 text-[#e5c07b]"
                                  : "bg-[#e06c75]/10 text-[#e06c75]"
                            }`}
                          >
                            {payment.status === "COMPLETED"
                              ? "Đã thanh toán"
                              : payment.status === "PENDING"
                                ? "Chờ xử lý"
                                : "Thất bại"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          ) : invoices.length === 0 ? (
            <div className="p-8 text-center text-xs sm:text-sm text-neutral-600 dark:text-neutral-500">
              Chưa có hóa đơn nào.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-500 text-[11px] uppercase tracking-wider">
                    <th className="py-3 px-4">Mã hóa đơn</th>
                    <th className="py-3 px-4">Kỳ hóa đơn</th>
                    <th className="py-3 px-4">Tổng tiền</th>
                    <th className="py-3 px-4">Đã trả</th>
                    <th className="py-3 px-4">Trạng thái</th>
                    <th className="py-3 px-4">Minh chứng</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
                  {invoices.map((inv) => (
                    <tr
                      key={inv.id}
                      className="hover:bg-neutral-50/50 dark:hover:bg-neutral-800/30 transition"
                    >
                      <td className="py-3.5 px-4 font-mono font-medium text-[11px]">
                        {inv.id.slice(0, 8)}
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-neutral-900 dark:text-white">
                        {fmtMonth(inv.billingMonth)}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-neutral-900 dark:text-white">
                        {fmtMoney(inv.totalAmount)}
                      </td>
                      <td className="py-3.5 px-4 text-neutral-600 dark:text-neutral-300">
                        {fmtMoney(inv.amountPaid)}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold ${
                            inv.status === "PAID"
                              ? "bg-[#98c379]/10 text-[#98c379]"
                              : "bg-[#e06c75]/10 text-[#e06c75]"
                          }`}
                        >
                          {inv.status === "PAID"
                            ? "Đã thanh toán"
                            : "Chưa thanh toán"}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        {inv.paymentProof ? (
                          <PaymentProofButton url={inv.paymentProof} />
                        ) : (
                          <span className="text-neutral-400 dark:text-neutral-600">
                            —
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
