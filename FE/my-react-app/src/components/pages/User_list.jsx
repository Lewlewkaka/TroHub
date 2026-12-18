import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AlertCircle, Bell, Filter, Loader2, Lock, Users, Wallet } from "lucide-react";
import AddButton from "../ui/Add_button";
import SearchBar from "../ui/SearchBar";
import TenantCard from "../ui/tenant/TenantCard";
import TenantFormModal from "../ui/tenant/TenantFormModal";
import api from "../util/api";
import { getCurrentUser } from "../util/currentUser";

const todayValue = () => {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
};

const nextYearValue = () => {
  const date = new Date();
  date.setFullYear(date.getFullYear() + 1);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
};

const emptyForm = () => ({
  name: "",
  phone: "",
  email: "",
  password: "",
  roomId: "",
  startDate: todayValue(),
  endDate: nextYearValue(),
  deposit: "",
});

export default function TenantList() {
  const navigate = useNavigate();
  const currentUser = getCurrentUser();
  const canLock = currentUser?.role === "SUPER_ADMIN";
  const [tenants, setTenants] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [paymentFilter, setPaymentFilter] = useState("all");
  const [remindingId, setRemindingId] = useState(null);
  const [remindingAll, setRemindingAll] = useState(false);
  const [remindError, setRemindError] = useState("");
  const [remindNotice, setRemindNotice] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState(emptyForm);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const loadRooms = async () => {
    const roomList = await api.get("/api/rooms/landlord_get_room");
    setRooms(
      (Array.isArray(roomList) ? roomList : []).filter(
        (room) => room.status === "EMPTY",
      ),
    );
  };

  const loadTenants = async () => {
    const data = await api.get("/api/user/tenant-accounts");
    setTenants(Array.isArray(data) ? data : []);
  };

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      setError("");
      try {
        await Promise.all([loadTenants(), loadRooms()]);
      } catch (err) {
        setError(err.message || "Không tải được danh sách người thuê");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const openModal = () => {
    setFormData({ ...emptyForm(), roomId: rooms[0]?.id || "" });
    setFormError("");
    setIsModalOpen(true);
  };

  const handleCreate = async (event) => {
    event.preventDefault();

    if (!formData.roomId) {
      setFormError("Vui lòng chọn phòng cho người thuê");
      return;
    }
    if (formData.endDate <= formData.startDate) {
      setFormError("Ngày kết thúc phải sau ngày bắt đầu");
      return;
    }

    setSaving(true);
    setFormError("");
    try {
      await api.post("/api/user/tenant-accounts", {
        name: formData.name.trim(),
        phone: formData.phone.trim() || null,
        email: formData.email.trim(),
        password: formData.password,
        roomId: formData.roomId,
        startDate: `${formData.startDate}T00:00:00`,
        endDate: `${formData.endDate}T00:00:00`,
        deposit: formData.deposit === "" ? null : Number(formData.deposit),
      });

      setIsModalOpen(false);
      setNotice(`Đã thêm người thuê ${formData.name.trim()} vào phòng.`);
      await Promise.all([loadTenants(), loadRooms()]);
    } catch (err) {
      setFormError(err.message || "Không thêm được người thuê");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleLock = async (tenant) => {
    const isLocked = tenant.status !== "ACTIVE";
    const action = isLocked ? "mở khóa" : "khóa";

    if (!window.confirm(`Bạn chắc muốn ${action} tài khoản ${tenant.name}?`)) {
      return;
    }

    setError("");
    setNotice("");
    try {
      const result = await api.patch(
        `/api/user/tenant-accounts/${tenant.id}/status`,
        { status: isLocked ? "ACTIVE" : "SUSPENDED" },
      );
      setTenants((prev) =>
        prev.map((item) =>
          item.id === tenant.id ? { ...item, status: result.status } : item,
        ),
      );
      setNotice(`Đã ${action} tài khoản ${tenant.name}.`);
    } catch (err) {
      setError(err.message || `Không ${action} được tài khoản`);
    }
  };

  const handleRemind = async (tenant) => {
    if (remindingId === tenant.id) return;
    setRemindingId(tenant.id);
    setRemindError("");
    try {
      await api.post("/notifications", {
        title: "Nhắc nhắc thanh toán tiền nhà",
        content: `Kính gửi ${tenant.name}, phòng ${tenant.roomName || ""} ${tenant.houseName ? `(${tenant.houseName})` : ""} còn nợ tiền nhà tháng này. Vui lòng kiểm tra và thanh toán sớm tại ứng dụng TrọHub.`,
        type: "BILLING",
        receiverIds: [tenant.id],
      });
      setRemindNotice(`Đã gửi nhắc nợ cho ${tenant.name}.`);
    } catch (err) {
      setRemindError(err.message || "Gửi nhắc nợ không thành công");
    } finally {
      setRemindingId(null);
    }
  };

  const handleRemindAll = async () => {
    if (remindingAll) return;
    setRemindingAll(true);
    setRemindError("");
    setRemindNotice("");
    try {
      const result = await api.post("/notifications/remind-unpaid-tenants", {});
      if (result?.count > 0) {
        setRemindNotice(
          `Đã gửi nhắc nợ cho ${result.count} người thuê chưa thanh toán.`
        );
      } else {
        setRemindNotice(
          result?.message || "Không có người thuê nào cần nhắc"
        );
      }
    } catch (err) {
      setRemindError(err.message || "Gửi nhắc nợ không thành công");
    } finally {
      setRemindingAll(false);
    }
  };

  const activeCount = tenants.filter((item) => item.status === "ACTIVE").length;
  const lockedCount = tenants.length - activeCount;

  const unpaidCount = tenants.filter(
    (item) => item.paymentStatus === "UNPAID"
  ).length;
  const overdueCount = tenants.filter(
    (item) => item.paymentStatus === "OVERDUE"
  ).length;

  const filteredTenants = tenants.filter((tenant) => {
    const keyword = searchTerm.trim().toLowerCase();
    const matchesSearch =
      !keyword ||
      tenant.name.toLowerCase().includes(keyword) ||
      (tenant.phone || "").includes(keyword) ||
      (tenant.email || "").toLowerCase().includes(keyword) ||
      (tenant.roomName || "").toLowerCase().includes(keyword) ||
      (tenant.houseName || "").toLowerCase().includes(keyword);

    const matchesPayment =
      paymentFilter === "all" ||
      tenant.paymentStatus === paymentFilter;

    return matchesSearch && matchesPayment;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Danh sách người thuê
            </h1>
            <span className="rounded-md border border-[#61afef]/30 bg-[#61afef]/10 px-2.5 py-0.5 text-xs font-semibold text-[#61afef]">
              {tenants.length} người
            </span>
          </div>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
            Quản lý tài khoản khách thuê, xem hồ sơ và khóa tài khoản khi cần
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleRemindAll}
            disabled={remindingAll || loading}
            title="Gửi thông báo nhắc nợ đến tất cả người thuê chưa thanh toán"
            className="inline-flex items-center gap-2 rounded-md border border-[#e06c75]/30 bg-[#e06c75]/5 px-4 py-2.5 text-sm font-semibold text-[#c0392b] shadow-sm transition hover:bg-[#e06c75]/10 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60 disabled:active:scale-100 dark:border-[#e06c75]/30 dark:bg-[#e06c75]/10 dark:text-[#e06c75] dark:hover:bg-[#e06c75]/20"
          >
            {remindingAll ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Bell className="h-4 w-4" />
            )}
            {remindingAll ? "Đang gửi..." : "Nhắc tất cả"}
          </button>
          <AddButton onClick={openModal}>Thêm người thuê</AddButton>
        </div>
      </div>

      {notice && (
        <div className="rounded-md border border-[#98c379]/30 bg-[#98c379]/10 px-4 py-3 text-sm text-[#98c379]">
          {notice}
        </div>
      )}

      {error && (
        <div className="rounded-md border border-[#e06c75]/30 bg-[#e06c75]/10 px-4 py-3 text-sm text-[#e06c75]">
          {error}
        </div>
      )}

      {remindNotice && (
        <div className="rounded-md border border-[#98c379]/30 bg-[#98c379]/10 px-4 py-3 text-sm text-[#98c379]">
          {remindNotice}
        </div>
      )}

      {remindError && (
        <div className="rounded-md border border-[#e06c75]/30 bg-[#e06c75]/10 px-4 py-3 text-sm text-[#e06c75]">
          {remindError}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <div className="rounded-md border border-gray-100 bg-white p-3 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-xs font-medium text-gray-600 dark:text-gray-500">
                Tổng người thuê
              </span>
              <h3 className="mt-1 text-base font-bold text-gray-900 dark:text-white">
                {tenants.length}
              </h3>
            </div>
            <Users
              className="h-5 w-5 shrink-0 text-neutral-600 dark:text-neutral-300"
              strokeWidth={1.6}
            />
          </div>
        </div>

        <div className="rounded-md border border-gray-100 bg-white p-3 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-xs font-medium text-gray-600 dark:text-gray-500">
                Đang hoạt động
              </span>
              <h3 className="mt-1 text-base font-bold text-[#2f7d32] dark:text-[#98c379]">
                {activeCount} người
              </h3>
            </div>
            <Users
              className="h-5 w-5 shrink-0 text-neutral-600 dark:text-neutral-300"
              strokeWidth={1.6}
            />
          </div>
        </div>

        <div className="rounded-md border border-gray-100 bg-white p-3 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-xs font-medium text-gray-600 dark:text-gray-500">
                Đã khóa
              </span>
              <h3 className="mt-1 text-base font-bold text-[#c0392b] dark:text-[#e06c75]">
                {lockedCount} người
              </h3>
            </div>
            <Lock
              className="h-5 w-5 shrink-0 text-neutral-600 dark:text-neutral-300"
              strokeWidth={1.6}
            />
          </div>
        </div>

        <div className="rounded-md border border-gray-100 bg-white p-3 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-xs font-medium text-gray-600 dark:text-gray-500">
                Còn nợ tiền nhà
              </span>
              <h3 className="mt-1 text-base font-bold text-[#e06c75] dark:text-[#e06c75]">
                {unpaidCount + overdueCount} người
              </h3>
            </div>
            <Wallet
              className="h-5 w-5 shrink-0 text-neutral-600 dark:text-neutral-300"
              strokeWidth={1.6}
            />
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-3 rounded-md border border-gray-100 bg-white p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between dark:border-neutral-800 dark:bg-neutral-900">
        <SearchBar
          className="relative w-full sm:w-80"
          placeholder="Tìm theo tên, SĐT, email, phòng..."
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
        />

        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-gray-600 dark:text-gray-500" />
          <select
            value={paymentFilter}
            onChange={(event) => setPaymentFilter(event.target.value)}
            className="cursor-pointer rounded-md border border-gray-200 bg-gray-50/50 px-3 py-2 text-sm text-gray-700 outline-none transition focus:border-[#61afef] focus:bg-white dark:border-neutral-700 dark:bg-neutral-800 dark:text-gray-200 dark:focus:bg-neutral-900"
          >
            <option value="all">Tất cả trạng thái thanh toán</option>
            <option value="PAID">Đã thanh toán</option>
            <option value="UNPAID">Chưa thanh toán</option>
            <option value="OVERDUE">Quá hạn</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center rounded-md border border-gray-100 bg-white py-16 text-sm text-gray-600 dark:border-neutral-800 dark:bg-neutral-900 dark:text-gray-400">
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Đang tải danh sách người thuê...
        </div>
      ) : filteredTenants.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredTenants.map((tenant) => (
            <TenantCard
              key={tenant.id}
              tenant={tenant}
              canLock={canLock}
              reminding={remindingId === tenant.id}
              onOpen={() => navigate(`/tenants/${tenant.id}`)}
              onToggleLock={handleToggleLock}
              onRemind={handleRemind}
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-md border border-gray-100 bg-white p-12 text-center dark:border-neutral-800 dark:bg-neutral-900">
          <AlertCircle className="mb-3 h-12 w-12 text-gray-400 dark:text-gray-600" />
          <h3 className="text-base font-bold text-gray-800 dark:text-gray-200">
            Không tìm thấy người thuê nào
          </h3>
          <p className="mt-1 text-xs text-gray-600 dark:text-gray-500">
            Thử đổi từ khóa tìm kiếm hoặc bộ lọc trạng thái
          </p>
        </div>
      )}

      <TenantFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        formData={formData}
        setFormData={setFormData}
        rooms={rooms}
        onSubmit={handleCreate}
        saving={saving}
        error={formError}
      />
    </div>
  );
}
