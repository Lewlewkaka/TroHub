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
  const [tenantId, setTenantId] = useState("");
  const [coTenantIds, setCoTenantIds] = useState([]);
  const [startDate, setStartDate] = useState(DEFAULT_START);
  const [endDate, setEndDate] = useState(DEFAULT_END);
  const [deposit, setDeposit] = useState("");
  const [tenantSearch, setTenantSearch] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const selectedRoom = rooms.find((room) => room.id === roomId);
  const capacity = Number(selectedRoom?.capacity || 0);
  const selectedCount = (tenantId ? 1 : 0) + coTenantIds.length;

  const keyword = tenantSearch.trim().toLowerCase();
  const filteredTenants = tenants.filter(
    (tenant) =>
      tenant.name.toLowerCase().includes(keyword) ||
      (tenant.phone || "").toLowerCase().includes(keyword),
  );

  const mainTenant = tenants.find((tenant) => tenant.id === tenantId);
  const coTenants = tenants.filter((tenant) => coTenantIds.includes(tenant.id));

  const handleChangeRoom = (value) => {
    setRoomId(value);
    const room = rooms.find((item) => item.id === value);
    setDeposit(room ? String(room.deposit || "") : "");
    const roomCapacity = Number(room?.capacity || 0);
    if (roomCapacity > 0) {
      setCoTenantIds((prev) => prev.slice(0, Math.max(roomCapacity - 1, 0)));
    }
  };

  const handleToggleMain = (id) => {
    setTenantId(id);
    setCoTenantIds((prev) => prev.filter((item) => item !== id));
    setError("");
  };

  const handleToggleCo = (id) => {
    if (id === tenantId) return;
    setCoTenantIds((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (capacity > 0 && prev.length + 1 >= capacity) return prev;
      return [...prev, id];
    });
    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!roomId) {
      setError("Vui lòng chọn phòng");
      return;
    }
    if (!tenantId) {
      setError("Vui lòng chọn khách thuê chính");
      return;
    }
    if (coTenantIds.includes(tenantId)) {
      setError("Người thuê chính không thể nằm trong danh sách người ở ghép");
      return;
    }
    if (capacity > 0 && 1 + coTenantIds.length > capacity) {
      setError(
        `Phòng ${selectedRoom?.name || ""} chỉ cho tối đa ${capacity} người ở`,
      );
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
      const result = await api.post("/contract", {
        roomId,
        tenantId,
        coTenantIds,
        startDate: `${startDate}T00:00:00`,
        endDate: `${endDate}T00:00:00`,
        deposit: Number(deposit),
      });
      onCreated(result);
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
                {" · "}
                Sức chứa:{" "}
                {capacity > 0 ? `${capacity} người` : "Không giới hạn"}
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
          <label className="mb-1 block text-xs font-semibold text-gray-700 dark:text-gray-300">
            Khách thuê chính &amp; người ở ghép{" "}
            <span className="text-[#e06c75]">*</span>
          </label>
          <p className="mb-2 text-[11px] text-gray-500 dark:text-neutral-400">
            Chọn 1 người thuê chính (đứng tên hợp đồng), sau đó tick thêm người
            ở ghép nếu phòng còn chỗ.
          </p>

          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={tenantSearch}
              onChange={(event) => setTenantSearch(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") event.preventDefault();
              }}
              placeholder="Tìm theo tên hoặc số điện thoại..."
              className="w-full rounded-md border border-gray-200 bg-gray-50 py-2 pl-9 pr-3 text-xs text-gray-900 outline-none focus:border-[#61afef] dark:border-neutral-700 dark:bg-neutral-800 dark:text-gray-100"
            />
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px]">
            <span className="rounded-md border border-[#61afef]/30 bg-[#61afef]/10 px-2 py-1 font-semibold text-[#2b6cb0] dark:text-[#61afef]">
              Chính: {mainTenant?.name || "Chưa chọn"}
            </span>
            <span className="rounded-md border border-[#98c379]/30 bg-[#98c379]/10 px-2 py-1 font-semibold text-[#2f7d32] dark:text-[#98c379]">
              Ở ghép:{" "}
              {coTenants.length > 0
                ? coTenants.map((tenant) => tenant.name).join(", ")
                : "Không có"}
            </span>
            {selectedRoom && (
              <span className="rounded-md border border-gray-200 bg-gray-50 px-2 py-1 font-semibold text-gray-600 dark:border-neutral-700 dark:bg-neutral-800 dark:text-gray-300">
                {selectedCount}
                {capacity > 0 ? `/${capacity}` : ""} người
              </span>
            )}
          </div>

          <div className="mt-2 max-h-56 space-y-1.5 overflow-y-auto rounded-md border border-gray-100 p-1.5 dark:border-neutral-800">
            {filteredTenants.length === 0 && (
              <p className="px-2 py-3 text-center text-[11px] text-gray-500 dark:text-neutral-400">
                Không tìm thấy khách thuê phù hợp.
              </p>
            )}

            {tenants.length === 0 && (
              <p className="px-2 pb-2 text-center text-[11px] text-[#9a6700] dark:text-[#e5c07b]">
                Tất cả khách thuê đều đang thuê phòng. Hãy thanh lý hợp đồng cũ
                hoặc thêm người thuê mới.
              </p>
            )}

            {filteredTenants.map((tenant) => {
              const isMain = tenantId === tenant.id;
              const isCo = coTenantIds.includes(tenant.id);
              const isFull =
                capacity > 0 &&
                !isCo &&
                coTenantIds.length >= Math.max(capacity - 1, 0);

              return (
                <div
                  key={tenant.id}
                  className={`flex items-start gap-2 rounded-md border p-2 text-xs transition ${
                    isMain
                      ? "border-[#61afef]/40 bg-[#61afef]/10"
                      : isCo
                        ? "border-[#98c379]/40 bg-[#98c379]/10"
                        : "border-gray-100 hover:bg-gray-50 dark:border-neutral-800 dark:hover:bg-neutral-800/60"
                  }`}
                >
                  <label className="flex flex-1 cursor-pointer items-start gap-2">
                    <input
                      type="radio"
                      name="tenant"
                      checked={isMain}
                      onChange={() => handleToggleMain(tenant.id)}
                      className="mt-0.5 cursor-pointer"
                    />
                    <span className="flex-1">
                      <span className="block font-semibold text-gray-800 dark:text-gray-200">
                        {tenant.name}
                      </span>
                      <span className="block text-[11px] text-gray-500 dark:text-neutral-400">
                        {tenant.phone || "Chưa có SĐT"}
                      </span>
                    </span>
                  </label>

                  <label
                    className={`flex shrink-0 items-center gap-1.5 rounded-md border px-2 py-1 text-[11px] font-semibold transition ${
                      isMain
                        ? "cursor-not-allowed border-gray-200 text-gray-400 dark:border-neutral-700 dark:text-neutral-500"
                        : isFull
                          ? "cursor-not-allowed border-gray-200 text-gray-400 dark:border-neutral-700 dark:text-neutral-500"
                          : isCo
                            ? "cursor-pointer border-[#98c379]/40 text-[#2f7d32] dark:text-[#98c379]"
                            : "cursor-pointer border-gray-200 text-gray-600 hover:border-[#98c379]/50 hover:text-[#2f7d32] dark:border-neutral-700 dark:text-neutral-300 dark:hover:text-[#98c379]"
                    }`}
                    title={
                      isMain
                        ? "Đang là người thuê chính"
                        : isFull
                          ? "Phòng đã đủ sức chứa"
                          : "Tick để thêm làm người ở ghép"
                    }
                  >
                    <input
                      type="checkbox"
                      checked={isCo}
                      disabled={isMain || isFull}
                      onChange={() => handleToggleCo(tenant.id)}
                      className="cursor-pointer disabled:cursor-not-allowed"
                    />
                    Ở ghép
                  </label>

                  {isMain && (
                    <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-[#61afef]" />
                  )}
                </div>
              );
            })}
          </div>

          {capacity === 1 && (
            <p className="mt-1.5 text-[11px] text-gray-500 dark:text-neutral-400">
              Phòng sức chứa 1 người nên không thể chọn thêm người ở ghép.
            </p>
          )}
        </div>
      </form>
    </Modal>
  );
}
