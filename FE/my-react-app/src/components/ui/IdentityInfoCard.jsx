import React from "react";
import Badge from "./Badge";

/**
 * IdentityInfoCard: Khối hiển thị thông tin định danh pháp lý (CCCD, ngày sinh, địa chỉ...)
 * - Hỗ trợ cả chế độ chỉ đọc (readOnly cho Admin) và chế độ chỉnh sửa (cho UserProfile).
 */
export default function IdentityInfoCard({
  data = {},
  readOnly = false,
  onChange = null,
  onSubmit = null,
  isSaving = false,
  title = "Thông tin định danh pháp lý",
  subtitle = "Dữ liệu pháp lý dùng cho việc ký kết hợp đồng điện tử và khai báo tạm trú",
  badgeText = "Định danh cấp 2",
}) {
  const handleChange = (field, val) => {
    if (onChange) onChange(field, val);
  };

  if (readOnly) {
    return (
      <div className="rounded-2xl border border-neutral-200/80 bg-white p-6 shadow-xs dark:border-neutral-800 dark:bg-neutral-900">
        <div className="flex items-center justify-between pb-4 mb-5 border-b border-neutral-100 dark:border-neutral-800">
          <div>
            <h3 className="text-base font-bold text-neutral-950 dark:text-white">
              {title}
            </h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              {subtitle}
            </p>
          </div>
          {badgeText && (
            <Badge variant="neutral" size="sm">
              {badgeText}
            </Badge>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
          <div className="p-3 rounded-xl bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-100 dark:border-neutral-800 space-y-1">
            <span className="text-[11px] font-semibold text-neutral-500 dark:text-neutral-400 block uppercase tracking-wider">
              Họ và tên
            </span>
            <b className="text-neutral-900 dark:text-white text-sm">
              {data.name || "Chưa cập nhật"}
            </b>
          </div>

          <div className="p-3 rounded-xl bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-100 dark:border-neutral-800 space-y-1">
            <span className="text-[11px] font-semibold text-neutral-500 dark:text-neutral-400 block uppercase tracking-wider">
              Số điện thoại
            </span>
            <b className="text-neutral-900 dark:text-white text-sm font-mono">
              {data.phone || "Chưa cập nhật"}
            </b>
          </div>

          <div className="p-3 rounded-xl bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-100 dark:border-neutral-800 space-y-1">
            <span className="text-[11px] font-semibold text-neutral-500 dark:text-neutral-400 block uppercase tracking-wider">
              Email
            </span>
            <b className="text-neutral-900 dark:text-white text-sm">
              {data.email || "Chưa cập nhật"}
            </b>
          </div>

          <div className="p-3 rounded-xl bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-100 dark:border-neutral-800 space-y-1">
            <span className="text-[11px] font-semibold text-neutral-500 dark:text-neutral-400 block uppercase tracking-wider">
              Số CCCD / CMND
            </span>
            <b className="text-neutral-900 dark:text-white text-sm font-mono">
              {data.cccd || "092002012345"}
            </b>
          </div>

          <div className="p-3 rounded-xl bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-100 dark:border-neutral-800 space-y-1">
            <span className="text-[11px] font-semibold text-neutral-500 dark:text-neutral-400 block uppercase tracking-wider">
              Ngày sinh & Giới tính
            </span>
            <b className="text-neutral-900 dark:text-white text-sm">
              {data.dob || "15/08/1998"} • {data.gender || "Nam"}
            </b>
          </div>

          <div className="p-3 rounded-xl bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-100 dark:border-neutral-800 space-y-1">
            <span className="text-[11px] font-semibold text-neutral-500 dark:text-neutral-400 block uppercase tracking-wider">
              Ngày cấp & Nơi cấp CCCD
            </span>
            <b className="text-neutral-900 dark:text-white text-sm">
              {data.cccdDate || "12/04/2022"} —{" "}
              {data.cccdPlace || "Cục CSQLHC về TTXH"}
            </b>
          </div>
        </div>

        {/* Địa chỉ thường trú */}
        <div className="mt-4 p-3.5 rounded-xl bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-100 dark:border-neutral-800 space-y-1">
          <span className="text-[11px] font-semibold text-neutral-500 dark:text-neutral-400 block uppercase tracking-wider">
            Địa chỉ thường trú / Hộ khẩu
          </span>
          <p className="text-xs sm:text-sm text-neutral-900 dark:text-white font-medium">
            {data.address ||
              "Số 123 Đường 3/2, Phường Xuân Khánh, Quận Ninh Kiều, TP. Cần Thơ"}
          </p>
        </div>

        {data.bio && (
          <div className="mt-4 p-3.5 rounded-xl bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-100 dark:border-neutral-800 space-y-1">
            <span className="text-[11px] font-semibold text-neutral-500 dark:text-neutral-400 block uppercase tracking-wider">
              Ghi chú / Giới thiệu
            </span>
            <p className="text-xs sm:text-sm text-neutral-700 dark:text-neutral-300">
              {data.bio}
            </p>
          </div>
        )}
      </div>
    );
  }

  // Editable Form Mode (cho UserProfile)
  return (
    <div className="w-full rounded-2xl border border-neutral-200/80 bg-white p-6 sm:p-7 shadow-xs dark:border-neutral-800 dark:bg-neutral-900 transition-colors">
      <div className="flex items-center justify-between pb-4 mb-6 border-b border-neutral-100 dark:border-neutral-800">
        <div>
          <h3 className="text-base sm:text-lg font-bold text-neutral-950 dark:text-white">
            {title}
          </h3>
          <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400">
            {subtitle}
          </p>
        </div>
        {badgeText && (
          <Badge variant="neutral" size="sm">
            {badgeText}
          </Badge>
        )}
      </div>

      <form onSubmit={onSubmit} className="space-y-4 sm:space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
          <div>
            <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5">
              Họ và tên <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={data.name || ""}
              onChange={(e) => handleChange("name", e.target.value)}
              required
              className="w-full rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50/60 dark:bg-neutral-800 px-4 py-2.5 sm:py-3 text-sm text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-900 dark:focus:ring-neutral-100/10 dark:focus:border-neutral-100 transition"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5">
              Số điện thoại <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={data.phone || ""}
              onChange={(e) => handleChange("phone", e.target.value)}
              required
              className="w-full rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50/60 dark:bg-neutral-800 px-4 py-2.5 sm:py-3 text-sm text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-900 dark:focus:ring-neutral-100/10 dark:focus:border-neutral-100 transition"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
          <div>
            <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5">
              Email thông báo <span className="text-red-500">*</span>
            </label>
            <input
              type="email"
              value={data.email || ""}
              onChange={(e) => handleChange("email", e.target.value)}
              required
              className="w-full rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50/60 dark:bg-neutral-800 px-4 py-2.5 sm:py-3 text-sm text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-900 dark:focus:ring-neutral-100/10 dark:focus:border-neutral-100 transition"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5">
              Số CCCD / CMND <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={data.cccd || ""}
              onChange={(e) => handleChange("cccd", e.target.value)}
              required
              className="w-full rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50/60 dark:bg-neutral-800 px-4 py-2.5 sm:py-3 text-sm text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-900 dark:focus:ring-neutral-100/10 dark:focus:border-neutral-100 transition"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
          <div>
            <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5">
              Ngày cấp CCCD
            </label>
            <input
              type="text"
              value={data.cccdDate || ""}
              onChange={(e) => handleChange("cccdDate", e.target.value)}
              className="w-full rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50/60 dark:bg-neutral-800 px-4 py-2.5 sm:py-3 text-sm text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-900 dark:focus:ring-neutral-100/10 dark:focus:border-neutral-100 transition"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5">
              Ngày sinh
            </label>
            <input
              type="date"
              value={data.dob || ""}
              onChange={(e) => handleChange("dob", e.target.value)}
              className="w-full rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50/60 dark:bg-neutral-800 px-4 py-2.5 sm:py-3 text-sm text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-900 dark:focus:ring-neutral-100/10 dark:focus:border-neutral-100 transition"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5">
              Giới tính
            </label>
            <select
              value={data.gender || "Nam"}
              onChange={(e) => handleChange("gender", e.target.value)}
              className="w-full rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50/60 dark:bg-neutral-800 px-4 py-2.5 sm:py-3 text-sm text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-900 dark:focus:ring-neutral-100/10 dark:focus:border-neutral-100 cursor-pointer transition"
            >
              <option value="Nam">Nam</option>
              <option value="Nữ">Nữ</option>
              <option value="Khác">Khác</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5">
            Nơi cấp CCCD
          </label>
          <input
            type="text"
            value={data.cccdPlace || ""}
            onChange={(e) => handleChange("cccdPlace", e.target.value)}
            className="w-full rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50/60 dark:bg-neutral-800 px-4 py-2.5 sm:py-3 text-sm text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-900 dark:focus:ring-neutral-100/10 dark:focus:border-neutral-100 transition"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5">
            Địa chỉ thường trú / Hộ khẩu
          </label>
          <input
            type="text"
            value={data.address || ""}
            onChange={(e) => handleChange("address", e.target.value)}
            className="w-full rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50/60 dark:bg-neutral-800 px-4 py-2.5 sm:py-3 text-sm text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-900 dark:focus:ring-neutral-100/10 dark:focus:border-neutral-100 transition"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5">
            Mô tả / Ghi chú
          </label>
          <textarea
            rows={3}
            value={data.bio || ""}
            onChange={(e) => handleChange("bio", e.target.value)}
            className="w-full rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50/60 dark:bg-neutral-800 px-4 py-3 text-sm text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-900 dark:focus:ring-neutral-100/10 dark:focus:border-neutral-100 transition"
          />
        </div>

        {onSubmit && (
          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center gap-2 px-6 py-2.5 sm:py-3 text-xs sm:text-sm font-semibold rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-white shadow-xs transition cursor-pointer"
            >
              Lưu thay đổi
            </button>
          </div>
        )}
      </form>
    </div>
  );
}
