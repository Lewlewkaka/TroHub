import {
  CircleAlert,
  Loader2,
  Printer,
  QrCode,
  Receipt,
} from "lucide-react";
import Modal from "../Modal";
import Badge from "../Badge";
import PaymentProofButton from "../PaymentProofButton";

const monthLabel = (value) => {
  const [year, month] = String(value || "").split("-");
  if (!year || !month) return "—";
  return `${month}/${year}`;
};

const DETAIL_LABELS = {
  RENT: "Tiền thuê phòng",
  ELECTRICITY: "Tiền điện tiêu thụ",
  WATER: "Tiền nước tiêu thụ",
};

const METER_UNITS = {
  ELECTRICITY: "kWh",
  WATER: "m³",
};

export default function InvoiceDetailModal({
  isOpen,
  onClose,
  invoice,
  onOpenQr,
  onMarkPaid,
  markingPaidId,
  onExportDraft,
  exportingDraft = false,
}) {
  const details = Array.isArray(invoice?.details) ? invoice.details : [];
  const pending = Array.isArray(invoice?.pending) ? invoice.pending : [];
  const isDraft = Boolean(invoice?.isDraft);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        isDraft
          ? `Chi tiết nháp: ${invoice?.room} - Tháng ${invoice?.month}`
          : `Chi tiết Hóa đơn: ${invoice?.id}`
      }
      maxWidth="max-w-xl"
      footer={
        invoice && (
          <div className="flex flex-col w-full gap-3 sm:flex-row sm:items-center sm:justify-between">
            {isDraft ? (
              <>
                <span className="text-[11px] leading-relaxed text-gray-600 dark:text-gray-400">
                  Đây là bản tạm tính, chưa lưu vào hệ thống. Xuất hóa đơn để chốt
                  và gửi thông báo cho khách thuê.
                </span>
                <div className="flex shrink-0 items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={onClose}
                    disabled={exportingDraft}
                    className="cursor-pointer rounded-md border border-gray-200 px-4 py-2 text-xs font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-50 dark:border-neutral-700 dark:text-gray-200 dark:hover:bg-neutral-800"
                  >
                    Đóng
                  </button>
                  <button
                    type="button"
                    onClick={() => onExportDraft?.(invoice)}
                    disabled={exportingDraft}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-neutral-900 px-4 py-2 text-xs font-semibold text-white shadow-md transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-60 dark:border dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100 dark:hover:bg-neutral-700"
                  >
                    {exportingDraft ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        Đang xuất...
                      </>
                    ) : (
                      <>
                        <Receipt className="h-3.5 w-3.5" />
                        Xuất hóa đơn
                      </>
                    )}
                  </button>
                </div>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => onOpenQr(invoice)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-[#61afef]/10 px-4 py-2 text-xs font-semibold text-[#61afef] transition hover:bg-[#61afef]/20"
                >
                  <QrCode className="h-4 w-4" />
                  Mở VietQR
                </button>

                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-gray-100 px-4 py-2 text-xs font-semibold text-gray-700 transition hover:bg-gray-200 dark:bg-neutral-800 dark:text-gray-200"
                  >
                    <Printer className="h-4 w-4" />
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
                      className="cursor-pointer rounded-md bg-neutral-900 px-4 py-2 text-xs font-semibold text-white shadow-md transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-60 dark:border dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100 dark:hover:bg-neutral-700"
                    >
                      {markingPaidId === invoice.invoiceUuid
                        ? "Đang xác nhận..."
                        : "Xác nhận Đã thu tiền"}
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        )
      }
    >
      {invoice && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 rounded-md bg-gray-50 p-3.5 text-xs dark:bg-neutral-800/60">
            <div>
              <span className="block text-gray-600 dark:text-gray-400">Phòng:</span>
              <b className="text-sm text-gray-900 dark:text-white">
                {invoice.room} ({invoice.house})
              </b>
            </div>
            <div>
              <span className="block text-gray-600 dark:text-gray-400">
                Khách thuê{invoice.coTenantNames?.length > 0 ? " chính" : ""}:
              </span>
              <b className="text-sm text-gray-900 dark:text-white">
                {invoice.tenant}
              </b>
            </div>
            {invoice.coTenantNames?.length > 0 && (
              <div className="col-span-2">
                <span className="block text-gray-600 dark:text-gray-400">
                  Ở ghép ({invoice.coTenantNames.length} người — dùng chung hóa
                  đơn này):
                </span>
                <b className="text-xs text-gray-900 dark:text-white">
                  {invoice.coTenantNames.join(", ")}
                </b>
              </div>
            )}
            <div>
              <span className="block text-gray-600 dark:text-gray-400">Kỳ hóa đơn:</span>
              <b className="text-gray-900 dark:text-white">
                Tháng {invoice.month}
              </b>
            </div>
            <div>
              <span className="block text-gray-600 dark:text-gray-400">Trạng thái:</span>
              <Badge variant={invoice.statusVariant} dot size="xs">
                {invoice.statusText}
              </Badge>
            </div>
            {invoice.readingMonth && (
              <div className="col-span-2 text-[11px] text-gray-600 dark:text-gray-400">
                Điện/nước lấy theo chỉ số tháng{" "}
                <b className="text-gray-800 dark:text-gray-200">
                  {monthLabel(invoice.readingMonth)}
                </b>
                {pending.length > 0 ? " (còn thiếu chỉ số)" : ""}
              </div>
            )}
          </div>

          {pending.length > 0 && (
            <div className="space-y-1 rounded-md border border-[#e5c07b]/30 bg-[#e5c07b]/10 p-3 text-xs text-[#e5c07b]">
              <p className="flex items-center gap-1.5 font-semibold">
                <CircleAlert className="h-3.5 w-3.5 shrink-0" />
                Chưa có chỉ số tháng {monthLabel(invoice.readingMonth)}:
              </p>
              {pending.map((item) => (
                <p key={item.serviceId} className="pl-5">
                  · {item.message}
                </p>
              ))}
              <p className="pl-5 text-[11px] leading-relaxed opacity-90">
                {isDraft
                  ? "Hóa đơn xuất ra lúc này sẽ chưa cộng khoản trên. Khi bạn ghi chỉ số, hóa đơn (nếu khách chưa thanh toán) sẽ tự tính lại."
                  : "Khoản này sẽ tự cộng vào hóa đơn khi bạn ghi chỉ số, miễn là khách chưa thanh toán."}
              </p>
            </div>
          )}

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
            <span className="block text-xs font-bold uppercase tracking-wider text-gray-900 dark:text-white">
              Bảng kê các khoản mục:
            </span>

            {details.length > 0 ? (
              <div className="divide-y divide-neutral-100 rounded-md border border-gray-100 text-xs dark:divide-neutral-800 dark:border-neutral-800">
                {details.map((detail, idx) => {
                  const label = DETAIL_LABELS[detail.type] || detail.name;
                  const isMeter =
                    detail.type === "ELECTRICITY" || detail.type === "WATER";
                  const isRoom = detail.type === "RENT";
                  const isService = !isRoom && !isMeter;
                  return (
                    <div
                      key={`${detail.name}-${idx}`}
                      className={`flex justify-between p-2.5 ${
                        isService ? "bg-gray-50/40 dark:bg-neutral-800/30" : ""
                      }`}
                    >
                      <div>
                        <span className="block text-gray-700 dark:text-gray-300">
                          {idx + 1}. {label}
                        </span>
                        {!isRoom && (
                          <span className="text-[10px] text-gray-600 dark:text-gray-400">
                            {Number(detail.quantity).toLocaleString("vi-VN")}
                            {isMeter ? ` ${METER_UNITS[detail.type]}` : ""} ×{" "}
                            {Number(detail.unitPrice).toLocaleString("vi-VN")} đ
                          </span>
                        )}
                      </div>
                      <b className="text-gray-900 dark:text-white">
                        {Number(detail.total).toLocaleString("vi-VN")} đ
                      </b>
                    </div>
                  );
                })}

                <div className="flex justify-between bg-[#61afef]/10 p-3.5 text-sm">
                  <span className="font-bold text-[#61afef]">
                    {isDraft ? "TỔNG TẠM TÍNH:" : "TỔNG CỘNG THANH TOÁN:"}
                  </span>
                  <b className="text-base font-extrabold text-[#61afef]">
                    {Number(invoice.totalAmount).toLocaleString("vi-VN")} đ
                  </b>
                </div>
              </div>
            ) : invoice.hasDetails ? (
              <div className="divide-y divide-neutral-100 rounded-md border border-gray-100 text-xs dark:divide-neutral-800 dark:border-neutral-800">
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
                    <span className="block text-gray-700 dark:text-gray-300">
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
                    <span className="block text-gray-700 dark:text-gray-300">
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
                    className="flex justify-between bg-gray-50/40 p-2.5 dark:bg-neutral-800/30"
                  >
                    <div>
                      <span className="block text-gray-600 dark:text-gray-400">
                        {4 + idx}. {svc.name}
                      </span>
                      <span className="text-[10px] text-gray-600 dark:text-gray-400">
                        {svc.quantity} ×{" "}
                        {svc.unitPrice.toLocaleString("vi-VN")} đ
                      </span>
                    </div>
                    <b className="text-gray-800 dark:text-gray-200">
                      {svc.amount.toLocaleString("vi-VN")} đ
                    </b>
                  </div>
                ))}
                <div className="flex justify-between bg-[#61afef]/10 p-3.5 text-sm">
                  <span className="font-bold text-[#61afef]">
                    TỔNG CỘNG THANH TOÁN:
                  </span>
                  <b className="text-base font-extrabold text-[#61afef]">
                    {invoice.totalAmount.toLocaleString("vi-VN")} đ
                  </b>
                </div>
              </div>
            ) : (
              <p className="rounded-md border border-dashed border-gray-200 p-3 text-xs text-gray-600 dark:border-neutral-700 dark:text-gray-400">
                Hóa đơn này chưa có bảng kê chi tiết, dữ liệu chỉ có tổng tiền.
              </p>
            )}
          </div>
        </div>
      )}
    </Modal>
  );
}
