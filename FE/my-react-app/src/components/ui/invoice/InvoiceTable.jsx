import { Eye, QrCode } from "lucide-react";
import Badge from "../Badge";
import PaymentProofButton from "../PaymentProofButton";

export default function InvoiceTable({
  invoices,
  onOpenDetail,
  onOpenQr,
  onMarkPaid,
  markingPaidId,
}) {
  return (
    <div className="rounded-md bg-white dark:bg-neutral-900 border border-gray-100 dark:border-neutral-800 shadow-sm overflow-x-auto">
      <table className="w-full text-left text-xs text-gray-600 dark:text-gray-400">
        <thead>
          <tr className="border-b border-gray-100 dark:border-neutral-800 text-gray-600 dark:text-gray-500 font-semibold uppercase tracking-wider text-[11px]">
            <th className="py-3.5 px-4">Mã Hóa đơn</th>
            <th className="py-3.5 px-3">Phòng</th>
            <th className="py-3.5 px-3">Khách thuê</th>
            <th className="py-3.5 px-3">Tiền phòng</th>
            <th className="py-3.5 px-3">Điện & Nước</th>
            <th className="py-3.5 px-3">Tổng tiền</th>
            <th className="py-3.5 px-3">Trạng thái</th>
            <th className="py-3.5 pr-4 text-right">Thao tác</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
          {invoices.map((item) => (
            <tr
              key={item.id}
              className="hover:bg-gray-50/70 dark:hover:bg-neutral-800/50 transition"
            >
              <td className="py-3.5 px-4 font-mono font-bold text-gray-900 dark:text-white">
                {item.id}
              </td>

              <td className="py-3.5 px-3">
                <span className="font-semibold text-gray-800 dark:text-gray-200 bg-gray-100 dark:bg-neutral-800 px-2 py-0.5 rounded">
                  {item.room}
                </span>
                <span className="block text-[10px] text-gray-600 dark:text-gray-400 mt-0.5">
                  {item.house}
                </span>
              </td>

              <td className="py-3.5 px-3 font-medium text-gray-800 dark:text-gray-200">
                {item.tenant}
              </td>

              <td className="py-3.5 px-3 text-gray-700 dark:text-gray-300">
                {item.hasDetails
                  ? `${item.roomRent.toLocaleString("vi-VN")} đ`
                  : "—"}
              </td>

              <td className="py-3.5 px-3 text-gray-700 dark:text-gray-300">
                {item.hasDetails
                  ? `${(item.elecTotal + item.waterTotal).toLocaleString("vi-VN")} đ`
                  : "—"}
              </td>

              <td className="py-3.5 px-3 font-bold text-[#61afef] text-sm">
                {item.totalAmount.toLocaleString("vi-VN")} đ
              </td>

              <td className="py-3.5 px-3">
                <Badge variant={item.statusVariant} dot size="xs">
                  {item.statusText}
                </Badge>
              </td>

              <td className="py-3.5 pr-4 text-right">
                <div className="flex items-center justify-end gap-1.5">
                  {item.paymentProof && (
                    <PaymentProofButton url={item.paymentProof} />
                  )}

                  <button
                    type="button"
                    onClick={() => onOpenDetail(item)}
                    className="p-1.5 text-gray-600 dark:text-gray-400 hover:scale-110 hover:bg-gray-100 dark:hover:bg-neutral-800 rounded-md transition"
                    title="Xem bảng kê chi tiết"
                  >
                    <Eye className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenQr(item)}
                    className="p-1.5 text-[#61afef] hover:scale-110 hover:bg-[#61afef]/20 dark:hover:bg-[#61afef]/10 rounded-md transition"
                    title="Mã VietQR chuyển khoản"
                  >
                    <QrCode className="w-4 h-4" />
                  </button>

                  {item.status !== "paid" && (
                    <button
                      type="button"
                      onClick={() => onMarkPaid(item)}
                      disabled={markingPaidId === item.invoiceUuid}
                      className="px-2.5 py-1 text-[11px] font-semibold text-[#98c379] bg-[#98c379]/10 hover:bg-[#98c379]/20 rounded-md transition cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {markingPaidId === item.invoiceUuid
                        ? "Đang thu..."
                        : "Thu tiền"}
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
