import Modal from "../Modal";

const inputClass =
  "w-full rounded-md border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm text-gray-900 outline-none transition focus:border-[#61afef] focus:bg-white dark:border-neutral-700 dark:bg-neutral-800 dark:text-gray-100 dark:focus:bg-neutral-900";

const labelClass =
  "mb-1.5 block text-xs font-semibold text-gray-700 dark:text-gray-300";

export default function TenantFormModal({
  isOpen,
  onClose,
  formData,
  setFormData,
  rooms,
  onSubmit,
  saving,
  error,
}) {
  const updateField = (field, value) =>
    setFormData((prev) => ({ ...prev, [field]: value }));

  const handleRoomChange = (roomId) => {
    const room = rooms.find((item) => item.id === roomId);
    setFormData((prev) => ({
      ...prev,
      roomId,
      deposit: room ? String(room.deposit ?? "") : prev.deposit,
    }));
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Thêm người thuê"
      description="Tạo tài khoản khách thuê và xếp vào phòng trống"
      maxWidth="max-w-xl"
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
            type="submit"
            form="tenant-form"
            disabled={saving || rooms.length === 0}
            className="rounded-md bg-neutral-900 px-5 py-2 text-xs font-semibold text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-60 dark:border dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100 dark:hover:bg-neutral-700"
          >
            {saving ? "Đang lưu..." : "Tạo người thuê"}
          </button>
        </>
      }
    >
      <form id="tenant-form" onSubmit={onSubmit} className="space-y-4">
        {error && (
          <div className="rounded-md border border-[#e06c75]/30 bg-[#e06c75]/10 px-3 py-2 text-xs font-semibold text-[#e06c75]">
            {error}
          </div>
        )}

        {rooms.length === 0 && (
          <div className="rounded-md border border-[#e5c07b]/30 bg-[#e5c07b]/10 px-3 py-2 text-xs text-[#e5c07b]">
            Không còn phòng trống. Hãy tạo phòng mới hoặc thanh lý hợp đồng cũ
            trước.
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className={labelClass}>
              Họ và tên <span className="text-[#e06c75]">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="VD: Nguyễn Văn An"
              value={formData.name}
              onChange={(event) => updateField("name", event.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Số điện thoại</label>
            <input
              type="text"
              placeholder="VD: 0912345678"
              value={formData.phone}
              onChange={(event) => updateField("phone", event.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>
              Email <span className="text-[#e06c75]">*</span>
            </label>
            <input
              type="email"
              required
              placeholder="tenant@gmail.com"
              value={formData.email}
              onChange={(event) => updateField("email", event.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>
              Mật khẩu <span className="text-[#e06c75]">*</span>
            </label>
            <input
              type="password"
              required
              minLength={6}
              placeholder="Ít nhất 6 ký tự"
              value={formData.password}
              onChange={(event) => updateField("password", event.target.value)}
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label className={labelClass}>
            Phòng trống <span className="text-[#e06c75]">*</span>
          </label>
          <select
            required
            value={formData.roomId}
            onChange={(event) => handleRoomChange(event.target.value)}
            className={`${inputClass} cursor-pointer`}
          >
            <option value="">Chọn phòng</option>
            {rooms.map((room) => (
              <option key={room.id} value={room.id}>
                {room.name} · {room.houseName} ·{" "}
                {Number(room.price || 0).toLocaleString("vi-VN")} đ
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className={labelClass}>
              Ngày bắt đầu <span className="text-[#e06c75]">*</span>
            </label>
            <input
              type="date"
              required
              value={formData.startDate}
              onChange={(event) => updateField("startDate", event.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>
              Ngày kết thúc <span className="text-[#e06c75]">*</span>
            </label>
            <input
              type="date"
              required
              value={formData.endDate}
              onChange={(event) => updateField("endDate", event.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Tiền cọc (VNĐ)</label>
            <input
              type="number"
              min="0"
              placeholder="VD: 3000000"
              value={formData.deposit}
              onChange={(event) => updateField("deposit", event.target.value)}
              className={inputClass}
            />
          </div>
        </div>
      </form>
    </Modal>
  );
}
