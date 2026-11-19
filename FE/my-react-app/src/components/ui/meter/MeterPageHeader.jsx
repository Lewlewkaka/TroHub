import { Save, FileCheck2 } from "lucide-react";
import Badge from "../Badge";

export default function MeterPageHeader({
  isElec,
  billingMonth,
  onSaveAll,
  onCreateInvoices,
  saving = false,
}) {
  const monthLabel = String(billingMonth || "")
    .split("-")
    .reverse()
    .join("/");

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <div className="flex items-center gap-2.5">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Ghi chỉ số {isElec ? "Điện (Electricity)" : "Nước (Water)"}
          </h1>
          <Badge variant={isElec ? "warning" : "info"} size="xs">
            Tháng {monthLabel}
          </Badge>
        </div>
        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
          Chốt chỉ số định kỳ hàng tháng, hỗ trợ nhập nhanh và tự động tính tiền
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
          className="inline-flex items-center gap-2 rounded-md bg-white dark:bg-neutral-800 border border-gray-200 dark:border-neutral-700 px-4 py-2.5 text-sm font-semibold text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-neutral-700 transition cursor-pointer active:scale-95"
        >
          <FileCheck2 className="w-4 h-4" />
          Tạo hóa đơn hàng loạt
        </button>
      </div>
    </div>
  );
}
