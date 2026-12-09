import React from "react";
import IdentityCardHeader from "./IdentityCardHeader";
import IdentityReadOnlyItem from "./IdentityReadOnlyItem";

export default function IdentityReadOnlyView({
  data = {},
  title,
  subtitle,
  badgeText,
}) {
  return (
    <div className="rounded-md border border-neutral-200/80 bg-white p-6 shadow-xs dark:border-neutral-800 dark:bg-neutral-900">
      <IdentityCardHeader
        title={title}
        subtitle={subtitle}
        badgeText={badgeText}
        wrapperClassName="flex items-center justify-between pb-4 mb-5 border-b border-neutral-100 dark:border-neutral-800"
        headingClassName="text-base font-bold text-neutral-950 dark:text-white"
        subtitleClassName="text-xs text-neutral-600 dark:text-neutral-400"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
        <IdentityReadOnlyItem
          label="Họ và tên"
          value={data.name || "Chưa cập nhật"}
        />
        <IdentityReadOnlyItem
          label="Số điện thoại"
          value={data.phone || "Chưa cập nhật"}
          mono
        />
        <IdentityReadOnlyItem
          label="Email"
          value={data.email || "Chưa cập nhật"}
        />
        <IdentityReadOnlyItem
          label="Số CCCD / CMND"
          value={data.cccd || "Chưa cập nhật"}
          mono
        />
        <IdentityReadOnlyItem
          label="Ngày sinh & Giới tính"
          value={
            data.dob || data.gender
              ? `${data.dob || "—"} • ${data.gender || "—"}`
              : "Chưa cập nhật"
          }
        />
        <IdentityReadOnlyItem
          label="Ngày cấp & Nơi cấp CCCD"
          value={
            data.cccdDate || data.cccdPlace
              ? `${data.cccdDate || "—"} — ${data.cccdPlace || "—"}`
              : "Chưa cập nhật"
          }
        />
      </div>

      <div className="mt-4 p-3.5 rounded-md bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-100 dark:border-neutral-800 space-y-1">
        <span className="text-[11px] font-semibold text-neutral-600 dark:text-neutral-400 block uppercase tracking-wider">
          Địa chỉ thường trú / Hộ khẩu
        </span>
        <p className="text-xs sm:text-sm text-neutral-900 dark:text-white font-medium">
          {data.address || "Chưa cập nhật"}
        </p>
      </div>

      {data.bio && (
        <div className="mt-4 p-3.5 rounded-md bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-100 dark:border-neutral-800 space-y-1">
          <span className="text-[11px] font-semibold text-neutral-600 dark:text-neutral-400 block uppercase tracking-wider">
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
