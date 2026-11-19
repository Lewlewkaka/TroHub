import { Save } from "lucide-react";

export default function PricingSettingsForm({
  priceConfig,
  setPriceConfig,
  onSubmit,
  saving,
}) {
  return (
    <form
      onSubmit={onSubmit}
      className="rounded-md bg-white dark:bg-neutral-900 border border-gray-100 dark:border-neutral-800 p-6 sm:p-8 shadow-sm space-y-6"
    >
      <div className="border-b border-gray-100 dark:border-neutral-800 pb-4">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white">
          Cấu hình Đơn giá Điện Nước & Chu kỳ thu
        </h3>
        <p className="text-xs text-gray-600 dark:text-gray-400">
          Đơn giá này sẽ được tự động điền khi tạo phòng mới hoặc chốt số hằng
          tháng
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
            Đơn giá Điện (VNĐ / kWh) <span className="text-[#e06c75]">*</span>
          </label>
          <input
            type="number"
            value={priceConfig.electricityPrice}
            onChange={(e) =>
              setPriceConfig({
                ...priceConfig,
                electricityPrice: Number(e.target.value),
              })
            }
            className="w-full rounded-md border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 px-3.5 py-2.5 text-sm font-bold text-gray-900 dark:text-white outline-none focus:border-[#61afef]"
          />
          <span className="text-[11px] text-gray-600 dark:text-gray-400 mt-1 block">
            Khuyên dùng: 3.000 - 4.000 đ/kWh
          </span>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
            Đơn giá Nước (VNĐ) <span className="text-[#e06c75]">*</span>
          </label>
          <input
            type="number"
            value={priceConfig.waterPrice}
            onChange={(e) =>
              setPriceConfig({
                ...priceConfig,
                waterPrice: Number(e.target.value),
              })
            }
            className="w-full rounded-md border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 px-3.5 py-2.5 text-sm font-bold text-gray-900 dark:text-white outline-none focus:border-[#61afef]"
          />
          <span className="text-[11px] text-gray-600 dark:text-gray-400 mt-1 block">
            Khuyên dùng: 20.000 - 30.000 đ/m³ (hoặc 50k-80k/người)
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div>
          <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
            Ngày chốt số hàng tháng
          </label>
          <select
            value={priceConfig.cutoffDate}
            onChange={(e) =>
              setPriceConfig({
                ...priceConfig,
                cutoffDate: Number(e.target.value),
              })
            }
            className="w-full rounded-md border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 px-3.5 py-2.5 text-sm text-gray-900 dark:text-gray-100 outline-none focus:border-[#61afef]"
          >
            <option value="20">Ngày 20 hàng tháng</option>
            <option value="25">Ngày 25 hàng tháng (Mặc định)</option>
            <option value="28">Ngày 28 hàng tháng</option>
            <option value="30">Ngày cuối tháng</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
            Hạn chót đóng tiền trọ
          </label>
          <select
            value={priceConfig.dueDate}
            onChange={(e) =>
              setPriceConfig({
                ...priceConfig,
                dueDate: Number(e.target.value),
              })
            }
            className="w-full rounded-md border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 px-3.5 py-2.5 text-sm text-gray-900 dark:text-gray-100 outline-none focus:border-[#61afef]"
          >
            <option value="3">Ngày 3 tháng sau</option>
            <option value="5">Ngày 5 tháng sau (Mặc định)</option>
            <option value="10">Ngày 10 tháng sau</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
            Phí phạt trễ hạn (VNĐ/ngày)
          </label>
          <input
            type="number"
            value={priceConfig.lateFeeDaily}
            onChange={(e) =>
              setPriceConfig({
                ...priceConfig,
                lateFeeDaily: Number(e.target.value),
              })
            }
            className="w-full rounded-md border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 px-3.5 py-2.5 text-sm text-gray-900 dark:text-gray-100 outline-none focus:border-[#61afef]"
          />
        </div>
      </div>

      <div className="flex justify-end pt-4 border-t border-gray-100 dark:border-neutral-800">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-md bg-neutral-900 px-5 py-2.5 text-sm font-semibold text-white shadow-md hover:bg-neutral-800 transition disabled:cursor-not-allowed disabled:opacity-50 dark:border dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100 dark:hover:bg-neutral-700 cursor-pointer"
        >
          <Save className="w-4 h-4" />
          {saving ? "Đang lưu..." : "Lưu bảng đơn giá"}
        </button>
      </div>
    </form>
  );
}
