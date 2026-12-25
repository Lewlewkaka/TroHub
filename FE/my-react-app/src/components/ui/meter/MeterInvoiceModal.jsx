import Modal from "../Modal";

const monthLabel = (value) => {
  const [year, month] = String(value || "").split("-");
  if (!year || !month) return "—";
  return `${month}/${year}`;
};

export default function MeterInvoiceModal({
  isOpen,
  onClose,
  onConfirm,
  invoiceCount,
  billingMonth,
  invoiceMonth,
  defaultPrice,
  unitLabel,
  submitting = false,
}) {
  const readingMonthLabel = monthLabel(billingMonth);
  const targetMonthLabel = monthLabel(invoiceMonth || billingMonth);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Lập hóa đơn tháng ${targetMonthLabel} hàng loạt`}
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
          Hệ thống sẽ lập hóa đơn tháng <b>{targetMonthLabel}</b> cho mọi phòng
          đang có hợp đồng hiệu lực và chưa có hóa đơn tháng này. Điện, nước
          được cộng theo chỉ số tháng <b>{readingMonthLabel}</b>.
        </p>

        <div className="p-3.5 rounded-md bg-[#61afef]/10 border border-[#61afef]/30 text-xs text-[#61afef] space-y-1">
          <div className="flex justify-between">
            <span>Phòng đã ghi chỉ số tháng {readingMonthLabel}:</span>
            <b className="text-sm">{invoiceCount} phòng</b>
          </div>
          <div className="flex justify-between">
            <span>Kỳ hóa đơn:</span>
            <b>Tháng {targetMonthLabel}</b>
          </div>
          <div className="flex justify-between">
            <span>Chỉ số lấy từ:</span>
            <b>Tháng {readingMonthLabel}</b>
          </div>
          <div className="flex justify-between">
            <span>Đơn giá áp dụng:</span>
            <b>
              {Number(defaultPrice || 0).toLocaleString("vi-VN")} đ/{unitLabel}
            </b>
          </div>
        </div>

        <p className="text-xs leading-relaxed text-gray-600 dark:text-gray-400">
          Phòng chưa có chỉ số tháng {readingMonthLabel} vẫn được lập hóa đơn
          tạm tính (tiền phòng + dịch vụ). Khi bạn ghi chỉ số, hóa đơn chưa
          thanh toán sẽ tự cập nhật thêm điện/nước.
        </p>
      </div>
    </Modal>
  );
}
