import { Save } from "lucide-react";

export default function GeneralSettingsForm({
  generalInfo,
  setGeneralInfo,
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
          Thông tin cơ sở & Nội quy
        </h3>
        <p className="text-xs text-gray-600 dark:text-gray-400">
          Các thông tin này sẽ hiển thị trên tiêu đề hóa đơn và hợp đồng
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
            Tên chuỗi nhà trọ / Khu trọ
          </label>
          <input
            type="text"
            value={generalInfo.systemName}
            onChange={(e) =>
              setGeneralInfo({ ...generalInfo, systemName: e.target.value })
            }
            className="w-full rounded-md border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 px-3.5 py-2.5 text-sm text-gray-900 dark:text-gray-100 outline-none focus:border-[#61afef]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
            Họ tên chủ trọ / Đại diện pháp lý
          </label>
          <input
            type="text"
            value={generalInfo.hostName}
            onChange={(e) =>
              setGeneralInfo({ ...generalInfo, hostName: e.target.value })
            }
            className="w-full rounded-md border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 px-3.5 py-2.5 text-sm text-gray-900 dark:text-gray-100 outline-none focus:border-[#61afef]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div>
          <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
            Số điện thoại Hotline
          </label>
          <input
            type="text"
            value={generalInfo.phone}
            onChange={(e) =>
              setGeneralInfo({ ...generalInfo, phone: e.target.value })
            }
            className="w-full rounded-md border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 px-3.5 py-2.5 text-sm text-gray-900 dark:text-gray-100 outline-none focus:border-[#61afef]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
            Email liên hệ
          </label>
          <input
            type="email"
            value={generalInfo.email}
            onChange={(e) =>
              setGeneralInfo({ ...generalInfo, email: e.target.value })
            }
            className="w-full rounded-md border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 px-3.5 py-2.5 text-sm text-gray-900 dark:text-gray-100 outline-none focus:border-[#61afef]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
            Giờ đóng cổng ban đêm
          </label>
          <input
            type="time"
            value={generalInfo.curfewTime}
            onChange={(e) =>
              setGeneralInfo({ ...generalInfo, curfewTime: e.target.value })
            }
            className="w-full rounded-md border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 px-3.5 py-2.5 text-sm text-gray-900 dark:text-gray-100 outline-none focus:border-[#61afef]"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
          Địa chỉ khu trọ chính
        </label>
        <input
          type="text"
          value={generalInfo.address}
          onChange={(e) =>
            setGeneralInfo({ ...generalInfo, address: e.target.value })
          }
          className="w-full rounded-md border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 px-3.5 py-2.5 text-sm text-gray-900 dark:text-gray-100 outline-none focus:border-[#61afef]"
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
          Nội quy nhà trọ (in phía sau hợp đồng)
        </label>
        <textarea
          rows={4}
          value={generalInfo.rules}
          onChange={(e) =>
            setGeneralInfo({ ...generalInfo, rules: e.target.value })
          }
          className="w-full rounded-md border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 px-3.5 py-2.5 text-gray-900 dark:text-gray-100 outline-none focus:border-[#61afef] leading-relaxed font-mono text-xs"
        />
      </div>

      <div className="flex justify-end pt-4 border-t border-gray-100 dark:border-neutral-800">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-md bg-neutral-900 px-5 py-2.5 text-sm font-semibold text-white shadow-md hover:bg-neutral-800 transition disabled:cursor-not-allowed disabled:opacity-50 dark:border dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100 dark:hover:bg-neutral-700 cursor-pointer"
        >
          <Save className="w-4 h-4" />
          {saving ? "Đang lưu..." : "Lưu thay đổi"}
        </button>
      </div>
    </form>
  );
}
