import { Building2, Save } from "lucide-react";

export default function PricingSettingsForm({
  utilityRows,
  setUtilityRows,
  priceConfig,
  setPriceConfig,
  onSubmit,
  saving,
}) {
  const handlePriceChange = (houseId, field, value) => {
    setUtilityRows((rows) =>
      rows.map((row) =>
        row.houseId === houseId ? { ...row, [field]: value } : row,
      ),
    );
  };

  return (
    <form
      onSubmit={onSubmit}
      className="rounded-md bg-white dark:bg-neutral-900 border border-gray-100 dark:border-neutral-800 p-6 sm:p-8 shadow-sm space-y-6"
    >
      <div className="border-b border-gray-100 dark:border-neutral-800 pb-4">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white">
          Đơn giá điện nước theo dãy trọ
        </h3>
        <p className="text-xs text-gray-600 dark:text-gray-400">
          Mỗi dãy có bảng giá riêng, dùng khi chốt chỉ số và lập hóa đơn.
        </p>
      </div>

      {utilityRows.length === 0 ? (
        <p className="rounded-md border border-gray-100 bg-gray-50 px-4 py-6 text-center text-sm text-gray-600 dark:border-neutral-800 dark:bg-neutral-800/60 dark:text-gray-400">
          Chưa có dãy trọ nào. Hãy tạo dãy trọ trước khi cấu hình đơn giá.
        </p>
      ) : (
        <div className="space-y-3">
          {utilityRows.map((row) => {
            const missingService = !row.electricityId || !row.waterId;

            return (
              <div
                key={row.houseId}
                className="rounded-md border border-gray-100 bg-gray-50/60 p-4 dark:border-neutral-800 dark:bg-neutral-800/40"
              >
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm font-semibold text-gray-900 dark:text-gray-100">
                    <Building2 className="h-4 w-4 text-[#61afef]" />
                    {row.houseName}
                  </div>
                  {missingService && (
                    <span className="text-[11px] text-[#9a6700] dark:text-[#e5c07b]">
                      Nhập giá để tạo dịch vụ còn thiếu
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                      Đơn giá Điện (VNĐ/{row.electricityUnit || "kWh"})
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      placeholder="VD: 3500"
                      value={row.electricityPrice}
                      onChange={(event) =>
                        handlePriceChange(
                          row.houseId,
                          "electricityPrice",
                          event.target.value,
                        )
                      }
                      className="w-full rounded-md border border-gray-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 px-3.5 py-2.5 text-sm font-bold text-gray-900 dark:text-white outline-none focus:border-[#61afef]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                      Đơn giá Nước (VNĐ/{row.waterUnit || "m3"})
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      placeholder="VD: 25000"
                      value={row.waterPrice}
                      onChange={(event) =>
                        handlePriceChange(
                          row.houseId,
                          "waterPrice",
                          event.target.value,
                        )
                      }
                      className="w-full rounded-md border border-gray-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 px-3.5 py-2.5 text-sm font-bold text-gray-900 dark:text-white outline-none focus:border-[#61afef]"
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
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
            {![20, 25, 28, 30].includes(Number(priceConfig.cutoffDate)) && (
              <option value={priceConfig.cutoffDate}>
                Ngày {priceConfig.cutoffDate} hàng tháng
              </option>
            )}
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
            {![3, 5, 10].includes(Number(priceConfig.dueDate)) && (
              <option value={priceConfig.dueDate}>
                Ngày {priceConfig.dueDate} tháng sau
              </option>
            )}
            <option value="3">Ngày 3 tháng sau</option>
            <option value="5">Ngày 5 tháng sau (Mặc định)</option>
            <option value="10">Ngày 10 tháng sau</option>
          </select>
        </div>
      </div>

      <div className="flex justify-end pt-4 border-t border-gray-100 dark:border-neutral-800">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-md bg-neutral-900 px-5 py-2.5 text-sm font-semibold text-white shadow-md hover:bg-neutral-800 transition disabled:cursor-not-allowed disabled:opacity-50 dark:border dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100 dark:hover:bg-neutral-700 cursor-pointer"
        >
          <Save className="w-4 h-4" />
          {saving ? "Đang lưu..." : "Lưu đơn giá"}
        </button>
      </div>
    </form>
  );
}
