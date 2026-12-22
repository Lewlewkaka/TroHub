import { Printer, QrCode } from "lucide-react";
import Modal from "../Modal";
import Badge from "../Badge";
import PaymentProofButton from "../PaymentProofButton";

export default function InvoiceDetailModal({
  isOpen,
  onClose,
  invoice,
  onOpenQr,
  onMarkPaid,
  markingPaidId,
}) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Chi tiết Hóa đơn: ${invoice?.id}`}
      maxWidth="max-w-xl"
      footer={
        invoice && (
          <div className="flex items-center justify-between w-full">
            <button
              type="button"
              onClick={() => onOpenQr(invoice)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#61afef] bg-[#61afef]/10 hover:bg-[#61afef]/20 rounded-md transition cursor-pointer"
            >
              <QrCode className="w-4 h-4" />
              Mở VietQR
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-gray-700 dark:text-gray-200 bg-gray-100 dark:bg-neutral-800 hover:bg-gray-200 rounded-md transition cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                In hóa đơn
              </button>
              {invoice.status !== "paid" && (
                <button
                  type="button"
                  onClick={async () => {
                    const ok = await onMarkPaid(invoice);
                    if (ok) onClose();
                  }}
                  disabled={markingPaidId === invoice.invoiceUuid}
                  className="px-4 py-2 text-xs font-semibold text-white bg-neutral-900 hover:bg-neutral-800 rounded-md shadow-md transition dark:border dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100 dark:hover:bg-neutral-700 cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {markingPaidId === invoice.invoiceUuid
                    ? "Đang xác nhận..."
                    : "Xác nhận Đã thu tiền"}
                </button>
              )}
            </div>
          </div>
        )
      }
    >
      {invoice && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 p-3.5 rounded-md bg-gray-50 dark:bg-neutral-800/60 text-xs">
            <div>
              <span className="text-gray-600 dark:text-gray-400 block">Phòng:</span>
              <b className="text-gray-900 dark:text-white text-sm">
                {invoice.room} ({invoice.house})
              </b>
            </div>
            <div>
              <span className="text-gray-600 dark:text-gray-400 block">Khách thuê:</span>
              <b className="text-gray-900 dark:text-white text-sm">
                {invoice.tenant}
              </b>
            </div>
            <div>
              <span className="text-gray-600 dark:text-gray-400 block">Kỳ hóa đơn:</span>
              <b className="text-gray-900 dark:text-white">
                Tháng {invoice.month}
              </b>
            </div>
            <div>
              <span className="text-gray-600 dark:text-gray-400 block">Trạng thái:</span>
              <Badge variant={invoice.statusVariant} dot size="xs">
                {invoice.statusText}
              </Badge>
            </div>
          </div>

          {invoice.paymentProof && (
            <div className="flex items-center justify-between gap-3 rounded-md border border-[#61afef]/25 bg-[#61afef]/5 p-3">
              <div>
                <span className="block text-xs font-bold text-gray-900 dark:text-white">
                  Ảnh minh chứng thanh toán
                </span>
                <span className="text-[11px] text-gray-600 dark:text-gray-400">
                  Khách thuê gửi kèm khi thanh toán
                </span>
              </div>
              <PaymentProofButton
                url={invoice.paymentProof}
                label="Xem ảnh minh chứng"
                showText
              />
            </div>
          )}

          <div className="space-y-2">
            <span className="text-xs font-bold text-gray-900 dark:text-white uppercase tracking-wider block">
              Bảng kê các khoản mục:
            </span>

            {invoice.hasDetails ? (
            <div className="border border-gray-100 dark:border-neutral-800 rounded-md divide-y divide-neutral-100 dark:divide-neutral-800 text-xs">
              <div className="flex justify-between p-2.5">
                <span className="text-gray-700 dark:text-gray-300">
                  1. Tiền thuê phòng
                </span>
                <b className="text-gray-900 dark:text-white">
                  {invoice.roomRent.toLocaleString("vi-VN")} đ
                </b>
              </div>

              <div className="flex justify-between p-2.5">
                <div>
                  <span className="text-gray-700 dark:text-gray-300 block">
                    2. Tiền điện tiêu thụ
                  </span>
                  <span className="text-[10px] text-gray-600 dark:text-gray-400">
                    {invoice.elecUnits} kWh ×{" "}
                    {invoice.elecPrice.toLocaleString("vi-VN")} đ
                  </span>
                </div>
                <b className="text-gray-900 dark:text-white">
                  {invoice.elecTotal.toLocaleString("vi-VN")} đ
                </b>
              </div>

              <div className="flex justify-between p-2.5">
                <div>
                  <span className="text-gray-700 dark:text-gray-300 block">
                    3. Tiền nước tiêu thụ
                  </span>
                  <span className="text-[10px] text-gray-600 dark:text-gray-400">
                    {invoice.waterUnits} m³ ×{" "}
                    {invoice.waterPrice.toLocaleString("vi-VN")} đ
                  </span>
                </div>
                <b className="text-gray-900 dark:text-white">
                  {invoice.waterTotal.toLocaleString("vi-VN")} đ
                </b>
              </div>

              {invoice.servicesDetail?.map((svc, idx) => (
                <div
                  key={idx}
                  className="flex justify-between p-2.5 bg-gray-50/40 dark:bg-neutral-800/30"
                >
                  <div>
                    <span className="text-gray-600 dark:text-gray-400 block">
                      {4 + idx}. {svc.name}
                    </span>
                    <span className="text-[10px] text-gray-600 dark:text-gray-400">
                      {svc.quantity} × {svc.unitPrice.toLocaleString("vi-VN")} đ
                    </span>
                  </div>
                  <b className="text-gray-800 dark:text-gray-200">
                    {svc.amount.toLocaleString("vi-VN")} đ
                  </b>
                </div>
              ))}

              <div className="flex justify-between p-3.5 bg-[#61afef]/10 text-sm">
                <span className="font-bold text-[#61afef]">
                  TỔNG CỘNG THANH TOÁN:
                </span>
                <b className="text-base font-extrabold text-[#61afef]">
                  {invoice.totalAmount.toLocaleString("vi-VN")} đ
                </b>
              </div>
            </div>
            ) : (
              <p className="rounded-md border border-dashed border-gray-200 dark:border-neutral-700 p-3 text-xs text-gray-600 dark:text-gray-400">
                Hóa đơn này chưa có bảng kê chi tiết, dữ liệu chỉ có tổng tiền.
              </p>
            )}
          </div>
        </div>
      )}
    </Modal>
  );
}
