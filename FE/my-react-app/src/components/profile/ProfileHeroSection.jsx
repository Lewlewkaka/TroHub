import React from "react";
import { Link } from "react-router-dom";
import { LayoutDashboard } from "lucide-react";
import ProfileHero from "../ui/ProfileHero";

/**
 * Khối hero lớn: avatar, thông tin liên hệ, badge vai trò và 4 chỉ số nhanh.
 */
export default function ProfileHeroSection({
  user,
  formData,
  roleLabel,
  isLandlord,
  isSuperAdmin,
  isLocked,
  isPaid,
  contract,
  roomDisplay,
  totalRooms,
  dashboardLink,
}) {
  return (
    <ProfileHero
      name={formData.name || user.name}
      roleLabel={roleLabel}
      businessName={
        isLandlord
          ? "Chủ nhà trọ đối tác TrọHub"
          : contract?.room?.name
            ? `Phòng: ${contract.room.name} (${contract.house?.name || ""})`
            : "Khách thuê hệ thống"
      }
      email={formData.email || user.email}
      phone={formData.phone || user.phone}
      address={formData.address || user.address || "—"}
      avatar={user.avatar}
      partnerBadge={isLandlord ? "SaaS TrọHub Partner" : "Thành viên TrọHub"}
      roleBadge={
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`rounded-lg px-2.5 py-1 text-xs font-bold ${
              isSuperAdmin
                ? "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                : isLandlord
                  ? "bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300"
                  : "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300"
            }`}
          >
            {roleLabel}
          </span>
          <span
            className={`rounded-lg border px-2.5 py-1 text-xs font-bold ${
              isLocked
                ? "border-rose-200 bg-rose-50 text-rose-700 dark:bg-rose-950 dark:text-rose-400"
                : "border-emerald-200 bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400"
            }`}
          >
            {isLocked ? "Tạm khóa" : "Đang hoạt động"}
          </span>
          {!isLandlord && !isSuperAdmin && (
            <span
              className={`rounded-lg border px-2.5 py-1 text-xs font-bold ${
                isPaid
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400"
                  : "border-rose-200 bg-rose-50 text-rose-700 dark:bg-rose-950 dark:text-rose-400"
              }`}
            >
              {isPaid ? "Đã thanh toán phòng" : "Chưa thanh toán phòng"}
            </span>
          )}
        </div>
      }
      actions={
        (isLandlord || isSuperAdmin) && (
          <Link
            to={dashboardLink}
            className="inline-flex items-center gap-1.5 rounded-xl bg-neutral-900 px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-neutral-800 sm:text-sm dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-white"
          >
            <LayoutDashboard className="h-4 w-4" /> Vào trang quản lý
          </Link>
        )
      }
      metrics={
        <>
          <div className="rounded-xl border border-neutral-100 bg-neutral-50 p-3.5 sm:p-4 dark:border-neutral-800/80 dark:bg-neutral-800/60">
            <span className="block text-[11px] font-medium text-neutral-500 sm:text-xs dark:text-neutral-400">
              {isLandlord ? "Cơ sở quản lý" : "Phòng đang ở"}
            </span>
            <span className="block truncate text-base font-bold text-neutral-950 sm:text-lg dark:text-white">
              {roomDisplay}
            </span>
          </div>

          {isLandlord ? (
            <div className="rounded-xl border border-neutral-100 bg-neutral-50 p-3.5 sm:p-4 dark:border-neutral-800/80 dark:bg-neutral-800/60">
              <span className="block text-[11px] font-medium text-neutral-500 sm:text-xs dark:text-neutral-400">
                Tổng số phòng
              </span>
              <span className="text-base font-bold text-neutral-950 sm:text-lg dark:text-white">
                {totalRooms} Phòng
              </span>
            </div>
          ) : (
            <div className="rounded-xl border border-neutral-100 bg-neutral-50 p-3.5 sm:p-4 dark:border-neutral-800/80 dark:bg-neutral-800/60">
              <span className="block text-[11px] font-medium text-neutral-500 sm:text-xs dark:text-neutral-400">
                Tiền phòng tháng này
              </span>
              <span
                className={`text-base font-bold sm:text-lg ${
                  isPaid
                    ? "text-emerald-600 dark:text-emerald-400"
                    : "text-rose-600 dark:text-rose-400"
                }`}
              >
                {isPaid ? "Đã thanh toán" : "Chưa thanh toán"}
              </span>
            </div>
          )}

          <div className="rounded-xl border border-neutral-100 bg-neutral-50 p-3.5 sm:p-4 dark:border-neutral-800/80 dark:bg-neutral-800/60">
            <span className="block text-[11px] font-medium text-neutral-500 sm:text-xs dark:text-neutral-400">
              {isLandlord ? "Thời hạn gói SaaS" : "Hợp đồng thuê"}
            </span>
            <span className="text-base font-bold text-neutral-900 sm:text-lg dark:text-neutral-100">
              {isLandlord
                ? "Đang hoạt động"
                : contract?.isActive
                  ? "Hiệu lực"
                  : "Chưa có"}
            </span>
          </div>

          <div className="rounded-xl border border-neutral-100 bg-neutral-50 p-3.5 sm:p-4 dark:border-neutral-800/80 dark:bg-neutral-800/60">
            <span className="block text-[11px] font-medium text-neutral-500 sm:text-xs dark:text-neutral-400">
              Vai trò
            </span>
            <span className="text-base font-bold text-neutral-950 sm:text-lg dark:text-white">
              {roleLabel}
            </span>
          </div>
        </>
      }
    />
  );
}
