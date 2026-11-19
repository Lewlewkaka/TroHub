import Modal from "../Modal";

export default function MeterInvoiceModal({
  isOpen,
  onClose,
  onConfirm,
  invoiceCount,
  billingMonth,
  defaultPrice,
  unitLabel,
  submitting = false,
}) {
  const monthLabel = String(billingMonth || "")
    .split("-")
    .reverse()
    .join("/");

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Tạo Hóa đơn Điện Nước Hàng Loạt"
      maxWidth="max-w-lg"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="px-4 py-2 text-xs font-semibold text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-neutral-800 rounded-md transition cursor-pointer disabled:opacity-50 dark:hover:bg-neutral-800"
          >
            Hủy
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={submitting}
            className="px-5 py-2 text-xs font-semibold text-white bg-neutral-900 hover:bg-neutral-800 rounded-md shadow-md transition dark:border dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100 dark:hover:bg-neutral-700 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? "Đang tạo..." : "Xác nhận tạo ngay"}
          </button>
        </>
      }
    >
      <div className="space-y-3">
        <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
          Hệ thống sẽ lập hoá đơn tháng <b>{monthLabel}</b> cho mọi phòng đang có
          hợp đồng hiệu lực và chưa có hoá đơn. Chỉ số điện nước đã ghi sẽ được
          tự cộng vào hoá đơn.
        </p>

        <div className="p-3.5 rounded-md bg-[#61afef]/10 border border-[#61afef]/30 text-xs text-[#61afef] space-y-1">
          <div className="flex justify-between">
            <span>Phòng đã ghi chỉ số:</span>
            <b className="text-sm">{invoiceCount} phòng</b>
          </div>
          <div className="flex justify-between">
            <span>Kỳ tính hóa đơn:</span>
            <b>Tháng {monthLabel}</b>
          </div>
          <div className="flex justify-between">
            <span>Đơn giá áp dụng:</span>
            <b>
              {defaultPrice.toLocaleString("vi-VN")} đ/{unitLabel}
            </b>
          </div>
        </div>
      </div>
    </Modal>
  );
}
