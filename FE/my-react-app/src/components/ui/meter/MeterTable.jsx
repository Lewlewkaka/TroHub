import { AlertTriangle } from "lucide-react";
import Badge from "../Badge";

export default function MeterTable({
  records,
  unitLabel,
  invoiceMonthLabel = "",
  onInputChange,
}) {
  return (
    <div className="rounded-md bg-white dark:bg-neutral-900 border border-gray-100 dark:border-neutral-800 shadow-sm overflow-x-auto">
      <table className="w-full text-left text-xs text-gray-600 dark:text-gray-400">
        <thead>
          <tr className="border-b border-gray-100 dark:border-neutral-800 text-gray-600 dark:text-gray-500 font-semibold uppercase tracking-wider text-[11px]">
            <th className="py-3.5 px-4">Mã phòng</th>
            <th className="py-3.5 px-3">Người thuê</th>
            <th className="py-3.5 px-3">Chỉ số cũ ({unitLabel})</th>
            <th className="py-3.5 px-3 min-w-[140px]">
              Chỉ số mới ({unitLabel})
            </th>
            <th className="py-3.5 px-3">Tiêu thụ</th>
            <th className="py-3.5 px-3">Đơn giá</th>
            <th className="py-3.5 px-3">Thành tiền</th>
            <th className="py-3.5 pr-4 text-right">Trạng thái</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
          {records.map((item) => (
            <tr
              key={item.id}
              className={`transition ${
                item.isInvalid
                  ? "bg-[#e06c75]/10"
                  : "hover:bg-gray-50/70 dark:hover:bg-neutral-800/50"
              }`}
            >
              <td className="py-3 px-4">
                <span className="font-bold text-gray-900 dark:text-white bg-gray-100 dark:bg-neutral-800 px-2 py-1 rounded-md">
                  {item.room}
                </span>
                <span className="block text-[10px] text-gray-600 dark:text-gray-400 mt-0.5">
                  {item.house || "Ninh Kiều"}
                </span>
              </td>

              <td className="py-3 px-3 font-medium text-gray-800 dark:text-gray-200">
                {item.tenant}
              </td>

              <td className="py-3 px-3 font-semibold text-gray-700 dark:text-gray-300">
                {item.oldVal}
              </td>

              <td className="py-3 px-3">
                <div className="relative">
                  <input
                    type="number"
                    placeholder={
                      item.locked
                        ? "HĐ tháng sau đã thu"
                        : "Nhập số mới..."
                    }
                    value={item.newVal}
                    disabled={item.locked}
                    title={
                      item.locked
                        ? `Hóa đơn tháng ${invoiceMonthLabel} đã thanh toán, không sửa được chỉ số`
                        : ""
                    }
                    onChange={(e) => onInputChange(item.id, e.target.value)}
                    className={`w-full rounded-md px-3 py-1.5 text-xs font-bold outline-none transition ${
                      item.locked
                        ? "border border-gray-200 dark:border-neutral-700 bg-gray-100 dark:bg-neutral-800 text-gray-400 dark:text-neutral-500 cursor-not-allowed"
                        : item.isInvalid
                          ? "border-2 border-[#e06c75] bg-[#e06c75]/10 text-[#e06c75]"
                          : item.isRecorded
                            ? "border border-[#98c379]/40 dark:border-[#98c379]/30 bg-[#98c379]/10 text-[#98c379] focus:border-[#61afef]"
                            : "border border-gray-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-gray-900 dark:text-white focus:border-[#61afef]"
                    }`}
                  />
                  {item.isInvalid && !item.locked && (
                    <span className="absolute -bottom-4 left-0 text-[10px] font-semibold text-[#e06c75] flex items-center gap-0.5 whitespace-nowrap">
                      <AlertTriangle className="w-2.5 h-2.5" /> Số mới &lt; số
                      cũ!
                    </span>
                  )}
                </div>
              </td>

              <td className="py-3 px-3">
                <span
                  className={`font-bold ${
                    item.isRecorded ? "text-[#61afef]" : "text-gray-600 dark:text-gray-400"
                  }`}
                >
                  {item.isRecorded
                    ? `${item.consumption} ${unitLabel}`
                    : "-"}
                </span>
              </td>

              <td className="py-3 px-3 text-gray-600 dark:text-gray-400">
                {item.price.toLocaleString("vi-VN")} đ
              </td>

              <td className="py-3 px-3 font-bold text-gray-900 dark:text-white">
                {item.isRecorded
                  ? `${item.amount.toLocaleString("vi-VN")} đ`
                  : "-"}
              </td>

              <td className="py-3 pr-4 text-right">
                {item.locked ? (
                  <Badge variant="warning" dot size="xs">
                    Đã thu HĐ sau
                  </Badge>
                ) : item.isRecorded ? (
                  <Badge variant="success" dot size="xs">
                    Đã ghi
                  </Badge>
                ) : (
                  <Badge variant="neutral" size="xs">
                    Chưa ghi
                  </Badge>
                )}
                {!item.locked && item.nextInvoiceStatus === "UNPAID" && (
                  <span className="mt-1 block text-[10px] font-medium text-[#61afef]">
                    HĐ {invoiceMonthLabel} chưa thu
                  </span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
