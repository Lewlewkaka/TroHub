import React from "react";
import IdentityCardHeader from "./IdentityCardHeader";
import IdentityFieldLabel from "./IdentityFieldLabel";

const inputClass =
  "w-full rounded-md border border-neutral-200 dark:border-neutral-700 bg-neutral-50/60 dark:bg-neutral-800 px-4 py-2.5 sm:py-3 text-sm text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-900 dark:focus:ring-neutral-100/10 dark:focus:border-neutral-100 transition";

export default function IdentityEditForm({
  data = {},
  onChange,
  onSubmit,
  isSaving = false,
  title,
  subtitle,
  badgeText,
}) {
  const handleChange = (field, val) => {
    if (onChange) onChange(field, val);
  };

  return (
    <div className="w-full rounded-md border border-neutral-200/80 bg-white p-6 sm:p-7 shadow-xs dark:border-neutral-800 dark:bg-neutral-900 transition-colors">
      <IdentityCardHeader
        title={title}
        subtitle={subtitle}
        badgeText={badgeText}
      />

      <form onSubmit={onSubmit} className="space-y-4 sm:space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
          <div>
            <IdentityFieldLabel required>Họ và tên</IdentityFieldLabel>
            <input
              type="text"
              value={data.name || ""}
              onChange={(e) => handleChange("name", e.target.value)}
              required
              className={inputClass}
            />
          </div>
          <div>
            <IdentityFieldLabel required>Số điện thoại</IdentityFieldLabel>
            <input
              type="text"
              inputMode="numeric"
              maxLength={10}
              placeholder="VD: 0912345678"
              value={data.phone || ""}
              onChange={(e) => handleChange("phone", e.target.value)}
              required
              className={inputClass}
            />
            <p className="mt-1 text-[11px] text-neutral-500 dark:text-neutral-400">
              Gồm 10 chữ số, bắt đầu bằng 0.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
          <div>
            <IdentityFieldLabel required>Email thông báo</IdentityFieldLabel>
            <input
              type="email"
              value={data.email || ""}
              onChange={(e) => handleChange("email", e.target.value)}
              required
              className={inputClass}
            />
          </div>
          <div>
            <IdentityFieldLabel required>Số CCCD / CMND</IdentityFieldLabel>
            <input
              type="text"
              inputMode="numeric"
              maxLength={12}
              placeholder="Gồm 12 chữ số"
              value={data.cccd || ""}
              onChange={(e) => handleChange("cccd", e.target.value)}
              required
              className={inputClass}
            />
            <p className="mt-1 text-[11px] text-neutral-500 dark:text-neutral-400">
              Gồm đúng 12 chữ số.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
          <div>
            <IdentityFieldLabel>Ngày cấp CCCD</IdentityFieldLabel>
            <input
              type="text"
              value={data.cccdDate || ""}
              onChange={(e) => handleChange("cccdDate", e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <IdentityFieldLabel>Ngày sinh</IdentityFieldLabel>
            <input
              type="date"
              value={data.dob || ""}
              onChange={(e) => handleChange("dob", e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <IdentityFieldLabel>Giới tính</IdentityFieldLabel>
            <select
              value={data.gender || "Nam"}
              onChange={(e) => handleChange("gender", e.target.value)}
              className={`${inputClass} cursor-pointer`}
            >
              <option value="Nam">Nam</option>
              <option value="Nữ">Nữ</option>
              <option value="Khác">Khác</option>
            </select>
          </div>
        </div>

        <div>
          <IdentityFieldLabel>Nơi cấp CCCD</IdentityFieldLabel>
          <input
            type="text"
            value={data.cccdPlace || ""}
            onChange={(e) => handleChange("cccdPlace", e.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <IdentityFieldLabel>Địa chỉ thường trú / Hộ khẩu</IdentityFieldLabel>
          <input
            type="text"
            value={data.address || ""}
            onChange={(e) => handleChange("address", e.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <IdentityFieldLabel>Mô tả / Ghi chú</IdentityFieldLabel>
          <textarea
            rows={3}
            value={data.bio || ""}
            onChange={(e) => handleChange("bio", e.target.value)}
            className={`${inputClass} py-3`}
          />
        </div>

        {onSubmit && (
          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center gap-2 px-6 py-2.5 sm:py-3 text-xs sm:text-sm font-semibold rounded-md bg-neutral-900 hover:bg-neutral-800 text-white dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-white shadow-xs transition cursor-pointer"
            >
              Lưu thay đổi
            </button>
          </div>
        )}
      </form>
    </div>
  );
}
