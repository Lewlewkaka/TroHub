import { useState } from "react";
import { CheckCircle2, CircleAlert, Search } from "lucide-react";
import Modal from "../Modal";
import api from "../../util/api";

const toDateInput = (date) =>
  new Date(date.getTime() - date.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);

const TODAY = new Date();
const DEFAULT_START = toDateInput(TODAY);
const DEFAULT_END = toDateInput(
  new Date(TODAY.getFullYear() + 1, TODAY.getMonth(), TODAY.getDate()),
);

export default function ContractFormModal({
  isOpen,
  onClose,
  rooms,
  tenants,
  onCreated,
}) {
  const [roomId, setRoomId] = useState("");
  const [tenantIds, setTenantIds] = useState([]);
  const [mainTenantId, setMainTenantId] = useState("");
  const [startDate, setStartDate] = useState(DEFAULT_START);
  const [endDate, setEndDate] = useState(DEFAULT_END);
  const [deposit, setDeposit] = useState("");
  const [tenantSearch, setTenantSearch] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const selectedRoom = rooms.find((room) => room.id === roomId);
  const selectedTenants = tenants.filter((tenant) =>
    tenantIds.includes(tenant.id),
  );

  const keyword = tenantSearch.trim().toLowerCase();
  const filteredTenants = tenants.filter(
    (tenant) =>
      tenant.name.toLowerCase().includes(keyword) ||
      (tenant.phone || "").toLowerCase().includes(keyword),
  );

  const handleChangeRoom = (value) => {
    setRoomId(value);
    const room = rooms.find((item) => item.id === value);
    setDeposit(room ? String(room.deposit || "") : "");
  };

  const handleToggleTenant = (tenantId) => {
    setTenantIds((prev) =>
      prev.includes(tenantId)
        ? prev.filter((id) => id !== tenantId)
        : [...prev, tenantId],
    );
    if (mainTenantId === tenantId) {
      setMainTenantId("");
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!roomId) {
      setError("Vui lòng chọn phòng");
      return;
    }
    if (tenantIds.length === 0) {
      setError("Vui lòng chọn ít nhất 1 khách thuê");
      return;
    }
    if (endDate <= startDate) {
      setError("Ngày kết thúc phải sau ngày bắt đầu");
      return;
    }
    if (deposit === "" || Number(deposit) < 0) {
      setError("Vui lòng nhập tiền cọc hợp lệ");
      return;
    }

    setSubmitting(true);
    try {
      await api.post("/contract", {
        roomId,
        tenantIds,
        mainTenantId: mainTenantId || tenantIds[0],
        startDate: `${startDate}T00:00:00`,
        endDate: `${endDate}T00:00:00`,
        deposit: Number(deposit),
      });
      onCreated();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Tạo hợp đồng thuê phòng"
      maxWidth="max-w-2xl"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md px-4 py-2 text-xs font-semibold text-gray-600 transition hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-neutral-800"
          >
            Hủy
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={submitting}
            className="rounded-md bg-neutral-900 px-5 py-2 text-xs font-semibold text-white shadow-md transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50 dark:border dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100 dark:hover:bg-neutral-700"
          >
            {submitting ? "Đang lưu..." : "Tạo hợp đồng"}
          </button>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="flex items-start gap-2 rounded-md border border-[#e06c75]/30 bg-[#e06c75]/10 p-3 text-xs text-[#e06c75]">
            <CircleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-gray-700 dark:text-gray-300">
              Phòng còn trống <span className="text-[#e06c75]">*</span>
            </label>
            <select
              value={roomId}
              onChange={(event) => handleChangeRoom(event.target.value)}
              className="w-full rounded-md border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm text-gray-900 outline-none focus:border-[#61afef] dark:border-neutral-700 dark:bg-neutral-800 dark:text-gray-100"
            >
              <option value="">-- Chọn phòng --</option>
              {rooms.map((room) => (
                <option key={room.id} value={room.id}>
                  {room.name} — {room.houseName} —{" "}
                  {room.price.toLocaleString("vi-VN")} đ
                </option>
              ))}
            </select>
            {rooms.length === 0 && (
              <p className="mt-1 text-[11px] text-[#9a6700] dark:text-[#e5c07b]">
                Không còn phòng trống. Tạo phòng mới trước khi lập hợp đồng.
              </p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-gray-700 dark:text-gray-300">
              Tiền cọc (VNĐ) <span className="text-[#e06c75]">*</span>
            </label>
            <input
              type="number"
              min="0"
              value={deposit}
              onChange={(event) => setDeposit(event.target.value)}
              placeholder="VD: 2500000"
              className="w-full rounded-md border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm text-gray-900 outline-none focus:border-[#61afef] dark:border-neutral-700 dark:bg-neutral-800 dark:text-gray-100"
            />
            {selectedRoom && (
              <p className="mt-1 text-[11px] text-gray-500 dark:text-neutral-400">
                Giá thuê: {selectedRoom.price.toLocaleString("vi-VN")} đ/tháng
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-gray-700 dark:text-gray-300">
              Ngày bắt đầu
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(event) => setStartDate(event.target.value)}
              className="w-full rounded-md border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm text-gray-900 outline-none focus:border-[#61afef] dark:border-neutral-700 dark:bg-neutral-800 dark:text-gray-100"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-gray-700 dark:text-gray-300">
              Ngày kết thúc
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(event) => setEndDate(event.target.value)}
              className="w-full rounded-md border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm text-gray-900 outline-none focus:border-[#61afef] dark:border-neutral-700 dark:bg-neutral-800 dark:text-gray-100"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-gray-700 dark:text-gray-300">
            Khách thuê <span className="text-[#e06c75]">*</span>
          </label>

          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={tenantSearch}
              onChange={(event) => setTenantSearch(event.target.value)}
              placeholder="Tìm theo tên hoặc số điện thoại..."
              className="w-full rounded-md border border-gray-200 bg-gray-50 py-2 pl-9 pr-3 text-xs text-gray-900 outline-none focus:border-[#61afef] dark:border-neutral-700 dark:bg-neutral-800 dark:text-gray-100"
            />
          </div>

          <div className="mt-2 max-h-44 space-y-1.5 overflow-y-auto rounded-md border border-gray-100 p-1.5 dark:border-neutral-800">
            {filteredTenants.length === 0 && (
              <p className="px-2 py-3 text-center text-[11px] text-gray-500 dark:text-neutral-400">
                Không tìm thấy khách thuê phù hợp.
              </p>
            )}

            {filteredTenants.map((tenant) => {
              const isChecked = tenantIds.includes(tenant.id);
              const isRenting = Boolean(tenant.roomName);

              return (
                <label
                  key={tenant.id}
                  className={`flex items-start gap-2 rounded-md border p-2 text-xs transition ${
                    isRenting
                      ? "cursor-not-allowed border-gray-100 opacity-50 dark:border-neutral-800"
                      : isChecked
                        ? "cursor-pointer border-[#61afef]/40 bg-[#61afef]/10"
                        : "cursor-pointer border-gray-100 hover:bg-gray-50 dark:border-neutral-800 dark:hover:bg-neutral-800/60"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={isChecked}
                    disabled={isRenting}
                    onChange={() => handleToggleTenant(tenant.id)}
                    className="mt-0.5"
                  />
                  <span className="flex-1">
                    <span className="block font-semibold text-gray-800 dark:text-gray-200">
                      {tenant.name}
                    </span>
                    <span className="block text-[11px] text-gray-500 dark:text-neutral-400">
                      {tenant.phone || "Chưa có SĐT"}
                      {isRenting
                        ? ` • đang thuê ${tenant.roomName} - ${tenant.houseName}`
                        : ""}
                    </span>
                  </span>
                  {isChecked && (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#61afef]" />
                  )}
                </label>
              );
            })}
          </div>
        </div>

        {selectedTenants.length > 0 && (
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-gray-700 dark:text-gray-300">
              Người đại diện hợp đồng
            </label>
            <select
              value={mainTenantId || selectedTenants[0]?.id || ""}
              onChange={(event) => setMainTenantId(event.target.value)}
              className="w-full rounded-md border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm text-gray-900 outline-none focus:border-[#61afef] dark:border-neutral-700 dark:bg-neutral-800 dark:text-gray-100"
            >
              {selectedTenants.map((tenant) => (
                <option key={tenant.id} value={tenant.id}>
                  {tenant.name} — {tenant.phone || "chưa có SĐT"}
                </option>
              ))}
            </select>
          </div>
        )}
      </form>
    </Modal>
  );
}
