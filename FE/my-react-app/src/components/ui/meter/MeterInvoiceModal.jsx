import Modal from "../Modal";

export default function MeterInvoiceModal({
  isOpen,
  onClose,
  onConfirm,
  invoiceCount,
  billingMonth,
  defaultPrice,
  unitLabel,
}) {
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
            className="px-4 py-2 text-xs font-semibold text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-neutral-800 rounded-md transition cursor-pointer"
          >
            Hủy
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="px-5 py-2 text-xs font-semibold text-white bg-neutral-900 hover:bg-neutral-800 rounded-md shadow-md transition dark:border dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100 dark:hover:bg-neutral-700 cursor-pointer"
          >
            Xác nhận tạo ngay
          </button>
        </>
      }
    >
      <div className="space-y-3">
        <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
          Hệ thống sẽ tự động tổng hợp chỉ số điện nước vừa ghi trong tháng{" "}
          <b>{billingMonth}</b> và tạo hóa đơn thanh toán cho{" "}
          <b>{invoiceCount} phòng</b> đã hoàn tất ghi số.
        </p>

        <div className="p-3.5 rounded-md bg-[#61afef]/10 border border-[#61afef]/30 text-xs text-[#61afef] space-y-1">
          <div className="flex justify-between">
            <span>Số phòng đủ điều kiện tạo:</span>
            <b className="text-sm">{invoiceCount} phòng</b>
          </div>
          <div className="flex justify-between">
            <span>Kỳ tính hóa đơn:</span>
            <b>Tháng {billingMonth}</b>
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
