import Modal from "../Modal";

export default function ServiceFormModal({
  isOpen,
  onClose,
  isEditing,
  formData,
  setFormData,
  onSubmit,
}) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        isEditing ? "Chỉnh sửa Dịch vụ Hệ thống" : "Thêm Dịch vụ Hệ thống"
      }
      maxWidth="max-w-lg"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md px-4 py-2 text-xs font-semibold text-gray-600 transition hover:bg-gray-100 cursor-pointer dark:text-gray-400 dark:hover:bg-neutral-800"
          >
            Hủy
          </button>
          <button
            type="submit"
            form="service-form"
            className="rounded-md bg-[#61afef] px-5 py-2 text-xs font-semibold text-neutral-950 shadow-md transition hover:bg-[#61afef]/85 cursor-pointer"
          >
            {isEditing ? "Cập nhật" : "Tạo dịch vụ"}
          </button>
        </>
      }
    >
      <form id="service-form" onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-gray-700 dark:text-gray-300">
            Tên dịch vụ <span className="text-[#e06c75]">*</span>
          </label>
          <input
            type="text"
            required
            placeholder="VD: Điện sinh hoạt, Nước máy, Wifi..."
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="w-full rounded-md border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm text-gray-900 outline-none focus:border-[#61afef] dark:border-neutral-700 dark:bg-neutral-800 dark:text-gray-100"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-gray-700 dark:text-gray-300">
              Đơn giá mặc định (VNĐ) <span className="text-[#e06c75]">*</span>
            </label>
            <input
              type="number"
              required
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
              className="w-full rounded-md border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm text-gray-900 outline-none focus:border-[#61afef] dark:border-neutral-700 dark:bg-neutral-800 dark:text-gray-100"
            >
              <option value="kwh">Theo đồng hồ (kWh)</option>
              <option value="m3">Theo đồng hồ (m³)</option>
              <option value="room">Theo phòng (phòng / tháng)</option>
              <option value="person">Theo đầu người (người / tháng)</option>
              <option value="quantity">Theo số lượng sử dụng</option>
            </select>
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-md border border-gray-100 bg-gray-50 p-3 dark:border-neutral-800 dark:bg-neutral-800/60">
          <input
            type="checkbox"
            id="isMetered"
            checked={formData.isMetered}
            onChange={(e) =>
              setFormData({ ...formData, isMetered: e.target.checked })
            }
            className="h-4 w-4 cursor-pointer rounded border-gray-300 text-[#61afef] focus:ring-[#61afef]/25"
          />
          <label
            htmlFor="isMetered"
            className="cursor-pointer text-xs font-medium text-gray-700 dark:text-gray-300"
          >
            Dịch vụ này cần <strong>chốt chỉ số đồng hồ</strong> hàng tháng
            (Điện, Nước...)
          </label>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-gray-700 dark:text-gray-300">
            Mô tả dịch vụ
          </label>
          <textarea
            rows={2}
            placeholder="Nhập mô tả, quy định hoặc ghi chú áp dụng..."
            value={formData.description}
            onChange={(e) =>
              setFormData({ ...formData, description: e.target.value })
            }
            className="w-full rounded-md border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm text-gray-900 outline-none focus:border-[#61afef] dark:border-neutral-700 dark:bg-neutral-800 dark:text-gray-100"
          />
        </div>
      </form>
    </Modal>
  );
}
