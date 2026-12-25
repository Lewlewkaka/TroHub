import { Save, FileCheck2 } from "lucide-react";
import Badge from "../Badge";

const monthLabel = (value) => {
  const [year, month] = String(value || "").split("-");
  if (!year || !month) return "—";
  return `${month}/${year}`;
};

export default function MeterPageHeader({
  isElec,
  billingMonth,
  invoiceMonth,
  onSaveAll,
  onCreateInvoices,
  saving = false,
}) {
  const readingMonthLabel = monthLabel(billingMonth);
  const invoiceMonthLabel = monthLabel(invoiceMonth || billingMonth);

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <div className="flex items-center gap-2.5">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Ghi chỉ số {isElec ? "Điện (Electricity)" : "Nước (Water)"}
          </h1>
          <Badge variant={isElec ? "warning" : "info"} size="xs">
            Tháng {readingMonthLabel}
          </Badge>
        </div>
        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
          Chốt chỉ số tháng {readingMonthLabel} để tính vào hóa đơn tháng{" "}
          {invoiceMonthLabel}. Sửa chỉ số sẽ tự cập nhật hóa đơn tháng sau nếu
          khách chưa thanh toán.
        </p>
      </div>

      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={onSaveAll}
          disabled={saving}
          className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-neutral-700 dark:bg-neutral-800 dark:text-gray-200 dark:hover:bg-neutral-700"
        >
          <Save className="w-4 h-4" />
          {saving ? "Đang lưu" : "Lưu chỉ số"}
        </button>
        <button
          type="button"
          onClick={onCreateInvoices}
          title={`Tạo hóa đơn tháng ${invoiceMonthLabel} từ chỉ số tháng ${readingMonthLabel}`}
          className="inline-flex items-center gap-2 rounded-md bg-white dark:bg-neutral-800 border border-gray-200 dark:border-neutral-700 px-4 py-2.5 text-sm font-semibold text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-neutral-700 transition cursor-pointer active:scale-95"
        >
          <FileCheck2 className="w-4 h-4" />
          Lập hóa đơn tháng {invoiceMonthLabel}
        </button>
      </div>
    </div>
  );
}
