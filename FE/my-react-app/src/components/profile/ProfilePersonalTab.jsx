import React from "react";
import IdentityInfoCard from "../ui/IdentityInfoCard";
import BankInfoCard from "../ui/BankInfoCard";
import { fmtDate } from "./profileFormat";

/**
 * Tab "Hồ sơ cá nhân": form định danh + thông tin tài khoản + ngân hàng.
 */
export default function ProfilePersonalTab({
  formData,
  user,
  hasBankInfo,
  onFieldChange,
  onSubmit,
}) {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 xl:grid-cols-12">
      <div className="lg:col-span-2 xl:col-span-8">
        <IdentityInfoCard
          data={formData}
          onChange={onFieldChange}
          onSubmit={onSubmit}
          title="Thông tin định danh"
          subtitle="Dữ liệu pháp lý dùng cho việc ký kết hợp đồng điện tử"
          badgeText="Định danh cấp 2"
        />
      </div>

      <div className="space-y-6 lg:col-span-1 xl:col-span-4">
        {/* THÔNG TIN HỆ THỐNG */}
        <div className="rounded-2xl border border-neutral-200/80 bg-white p-6 shadow-xs dark:border-neutral-800 dark:bg-neutral-900">
          <h3 className="mb-4 border-b border-neutral-100 pb-3 text-base font-bold text-neutral-950 dark:border-neutral-800 dark:text-white">
            Thông tin tài khoản hệ thống
          </h3>
          <div className="space-y-3 text-xs sm:text-sm">
            <div className="flex items-center justify-between border-b border-neutral-100 py-1.5 dark:border-neutral-800">
              <span className="text-neutral-500">Mã người dùng:</span>
              <span className="font-mono font-bold text-neutral-800 dark:text-neutral-200">
                UID-{user.id?.slice(0, 8) || "—"}
              </span>
            </div>
            <div className="flex items-center justify-between border-b border-neutral-100 py-1.5 dark:border-neutral-800">
              <span className="text-neutral-500">Loại tài khoản:</span>
              <b className="text-neutral-800 dark:text-neutral-200">
                {user.role || "TENANT"}
              </b>
            </div>
            <div className="flex items-center justify-between border-b border-neutral-100 py-1.5 dark:border-neutral-800">
              <span className="text-neutral-500">Tình trạng CCCD:</span>
              <span className="font-semibold text-emerald-600">
                {user.cccd ? "Đã xác minh" : "Chưa xác minh"}
              </span>
            </div>
            <div className="flex items-center justify-between py-1.5">
              <span className="text-neutral-500">Ngày tham gia:</span>
              <span className="font-medium text-neutral-800 dark:text-neutral-200">
                {fmtDate(user.createdAt)}
              </span>
            </div>
          </div>
        </div>

        {hasBankInfo ? (
          <BankInfoCard
            bankName={formData.bankName}
            bankAccount={formData.bankAccount}
            bankOwner={formData.bankOwner}
            taxCode={formData.taxCode}
          />
        ) : (
          <div className="w-full rounded-2xl border border-neutral-200/80 bg-white p-6 shadow-xs sm:p-7 dark:border-neutral-800 dark:bg-neutral-900">
            <h3 className="text-base font-bold text-neutral-950 dark:text-white">
              Thông tin thanh toán ngân hàng
            </h3>
            <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
              Chưa cập nhật thông tin ngân hàng.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
