import Modal from "../Modal";

const UNIT_OPTIONS = [
  { value: "kWh", label: "kWh (theo đồng hồ)" },
  { value: "m3", label: "m³ (theo đồng hồ)" },
  { value: "tháng", label: "tháng (thu cố định)" },
  { value: "chiếc", label: "chiếc (theo số lượng)" },
  { value: "người", label: "người (theo đầu người)" },
];

const isMeterUnit = (unit) => unit === "kWh" || unit === "m3";

export default function ServiceFormModal({
  isOpen,
  onClose,
  isEditing,
  formData,
  setFormData,
  houses,
  onSubmit,
  saving,
}) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? "Chỉnh sửa Dịch vụ" : "Thêm Dịch vụ"}
      maxWidth="max-w-lg"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-md px-4 py-2 text-xs font-semibold text-gray-600 transition hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-neutral-800"
          >
            Hủy
          </button>
          <button
            type="submit"
            form="service-form"
            disabled={saving}
            className="cursor-pointer rounded-md bg-neutral-900 px-5 py-2 text-xs font-semibold text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-60 dark:border dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100 dark:hover:bg-neutral-700"
          >
            {saving ? "Đang lưu..." : isEditing ? "Cập nhật" : "Tạo dịch vụ"}
          </button>
        </>
      }
    >
      <form id="service-form" onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-gray-700 dark:text-gray-300">
            Dãy trọ <span className="text-[#e06c75]">*</span>
          </label>
          <select
            required
            value={formData.houseId}
            onChange={(e) =>
              setFormData({ ...formData, houseId: e.target.value })
            }
            className="w-full cursor-pointer rounded-md border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm text-gray-900 outline-none focus:border-[#61afef] dark:border-neutral-700 dark:bg-neutral-800 dark:text-gray-100"
          >
            <option value="">Chọn dãy trọ</option>
            {houses.map((house) => (
              <option key={house.id} value={house.id}>
                {house.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-gray-700 dark:text-gray-300">
            Tên dịch vụ <span className="text-[#e06c75]">*</span>
          </label>
          <input
            type="text"
            required
            placeholder="VD: Điện, Nước, Rác, Gửi xe..."
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="w-full rounded-md border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm text-gray-900 outline-none focus:border-[#61afef] dark:border-neutral-700 dark:bg-neutral-800 dark:text-gray-100"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-gray-700 dark:text-gray-300">
              Đơn giá (VNĐ) <span className="text-[#e06c75]">*</span>
            </label>
            <input
              type="number"
              required
              min="0"
              step="0.01"
              placeholder="VD: 3500"
              value={formData.price}
              onChange={(e) =>
                setFormData({ ...formData, price: e.target.value })
              }
              className="w-full rounded-md border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm text-gray-900 outline-none focus:border-[#61afef] dark:border-neutral-700 dark:bg-neutral-800 dark:text-gray-100"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-gray-700 dark:text-gray-300">
              Đơn vị tính
            </label>
            <select
              value={formData.unit}
              onChange={(e) =>
                setFormData({ ...formData, unit: e.target.value })
              }
              className="w-full cursor-pointer rounded-md border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm text-gray-900 outline-none focus:border-[#61afef] dark:border-neutral-700 dark:bg-neutral-800 dark:text-gray-100"
            >
              {UNIT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-gray-700 dark:text-gray-300">
            Loại dịch vụ
          </label>
          <select
            value={formData.isDefault ? "default" : "optional"}
            onChange={(e) =>
              setFormData({
                ...formData,
                isDefault: e.target.value === "default",
              })
            }
            className="w-full cursor-pointer rounded-md border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm text-gray-900 outline-none focus:border-[#61afef] dark:border-neutral-700 dark:bg-neutral-800 dark:text-gray-100"
          >
            <option value="default">Mặc định — áp dụng cho mọi phòng</option>
            <option value="optional">Đăng ký — tenant dùng mới tính</option>
          </select>
          <p className="mt-1.5 text-[11px] leading-relaxed text-gray-600 dark:text-gray-400">
            {formData.isDefault
              ? "Điện, nước, wifi... thường là dịch vụ mặc định khi thuê phòng."
              : "Dịch vụ cộng thêm như dọn phòng, bảo trì, gửi xe... tenant đăng ký mới dùng."}
          </p>
        </div>

        <p className="rounded-md border border-gray-100 bg-gray-50 px-3.5 py-2.5 text-xs leading-relaxed text-gray-600 dark:border-neutral-800 dark:bg-neutral-800/60 dark:text-gray-400">
          {isMeterUnit(formData.unit)
            ? "Dịch vụ này sẽ được chốt chỉ số đồng hồ hàng tháng trước khi lập hóa đơn."
            : "Dịch vụ này thu cố định theo số lượng nhập khi lập hóa đơn."}
        </p>
      </form>
    </Modal>
  );
}
