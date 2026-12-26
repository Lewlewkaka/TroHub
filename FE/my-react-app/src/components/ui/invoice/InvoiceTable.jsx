import { Eye, Loader2, QrCode, Receipt } from "lucide-react";
import Badge from "../Badge";
import PaymentProofButton from "../PaymentProofButton";

const monthLabel = (value) => {
  const [year, month] = String(value || "").split("-");
  if (!year || !month) return "—";
  return `${month}/${year}`;
};

export default function InvoiceTable({
  rows = [],
  onOpenDetail,
  onOpenQr,
  onMarkPaid,
  onCreateInvoice,
  markingPaidId,
  creatingContractId,
}) {
  if (rows.length === 0) {
    return (
      <div className="rounded-md border border-dashed border-gray-200 bg-white p-6 text-center text-xs text-gray-600 shadow-sm dark:border-neutral-700 dark:bg-neutral-900 dark:text-gray-400">
        Không có phòng phù hợp với bộ lọc hiện tại.
      </div>
    );
  }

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
          {rows.map((item) => {
            const creating = creatingContractId === item.contractId;
            const isDraft = item.isDraft;
            const showAmounts = item.hasDetails || item.hasInvoice;

            return (
              <tr
                key={item.rowKey || item.id}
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
                  <span>{item.tenant}</span>
                  {item.coTenantNames?.length > 0 && (
                    <span className="mt-0.5 block text-[10px] font-normal text-gray-500 dark:text-gray-400">
                      Ở ghép: {item.coTenantNames.join(", ")}
                    </span>
                  )}
                </td>

                <td className="py-3.5 px-3 text-gray-700 dark:text-gray-300">
                  {showAmounts
                    ? `${item.roomRent.toLocaleString("vi-VN")} đ`
                    : "—"}
                </td>

                <td className="py-3.5 px-3 text-gray-700 dark:text-gray-300">
                  {showAmounts
                    ? `${(item.elecTotal + item.waterTotal).toLocaleString("vi-VN")} đ`
                    : "—"}
                </td>

                <td className="py-3.5 px-3">
                  {showAmounts ? (
                    <span className="font-bold text-[#61afef] text-sm">
                      {item.totalAmount.toLocaleString("vi-VN")} đ
                    </span>
                  ) : (
                    <span className="text-gray-500">—</span>
                  )}
                  {isDraft && (
                    <span className="block text-[10px] font-medium text-gray-500 dark:text-gray-400">
                      Tạm tính
                    </span>
                  )}
                </td>

                <td className="py-3.5 px-3">
                  <Badge variant={item.statusVariant} dot size="xs">
                    {item.statusText}
                  </Badge>
                  {item.hasPending && (
                    <span className="mt-1 block text-[10px] text-[#e5c07b]">
                      Thiếu chỉ số tháng {monthLabel(item.readingMonth)}
                    </span>
                  )}
                </td>

                <td className="py-3.5 pr-4 text-right">
                  <div className="flex items-center justify-end gap-1.5">
                    {item.paymentProof && (
                      <PaymentProofButton url={item.paymentProof} />
                    )}

                    {item.hasInvoice && (
                      <>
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
                      </>
                    )}

                    {item.canCreate && (
                      <>
                        <button
                          type="button"
                          onClick={() => onOpenDetail(item)}
                          className="p-1.5 text-gray-600 dark:text-gray-400 hover:scale-110 hover:bg-gray-100 dark:hover:bg-neutral-800 rounded-md transition"
                          title="Xem bản tạm tính"
                        >
                          <Eye className="w-4 h-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() => onCreateInvoice?.(item)}
                          disabled={creating || Boolean(creatingContractId)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-white bg-neutral-900 hover:bg-neutral-800 rounded-md transition cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-neutral-200"
                        >
                          {creating ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Receipt className="w-3.5 h-3.5" />
                          )}
                          {creating ? "Đang tạo..." : "Tạo hóa đơn"}
                        </button>
                      </>
                    )}

                    {!item.hasInvoice && !item.canCreate && (
                      <span className="text-gray-400 dark:text-gray-500">—</span>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
