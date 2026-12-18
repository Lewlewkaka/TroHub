import React from "react";
import { Link } from "react-router-dom";
import { LayoutDashboard } from "lucide-react";
import ProfileHero from "../ui/ProfileHero";

export default function ProfileHeroSection({
  user,
  avatarUrl,
  onAvatarClick,
  formData,
  roleLabel,
  isLandlord,
  isSuperAdmin,
  isLocked,
  isPaid,
  hasNoRoom = false,
  contract,
  roomDisplay,
  totalRooms,
  dashboardLink,
  embedded = false,
}) {
  return (
    <ProfileHero
      embedded={embedded}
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
      avatar={avatarUrl || user.avatar}
      onAvatarClick={onAvatarClick}
      partnerBadge={isLandlord ? "SaaS TrọHub Partner" : "Thành viên TrọHub"}
      roleBadge={
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`rounded px-2.5 py-1 text-xs font-bold ${
              isSuperAdmin
                ? "bg-[#e5c07b]/10 text-[#e5c07b]"
                : isLandlord
                  ? "bg-[#c678dd]/10 text-[#c678dd]"
                  : "bg-[#61afef]/10 text-[#61afef]"
            }`}
          >
            {roleLabel}
          </span>
          <span
            className={`rounded border px-2.5 py-1 text-xs font-bold ${
              isLocked
                ? "border-[#e06c75]/30 bg-[#e06c75]/10 text-[#e06c75]"
                : "border-[#98c379]/30 bg-[#98c379]/10 text-[#98c379]"
            }`}
          >
            {isLocked ? "Tạm khóa" : "Đang hoạt động"}
          </span>
          {!isLandlord && !isSuperAdmin && !hasNoRoom && (
            <span
              className={`rounded border px-2.5 py-1 text-xs font-bold ${
                isPaid
                  ? "border-[#98c379]/30 bg-[#98c379]/10 text-[#98c379]"
                  : "border-[#e06c75]/30 bg-[#e06c75]/10 text-[#e06c75]"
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
            className="inline-flex items-center gap-1.5 rounded-md bg-neutral-900 px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-neutral-800 sm:text-sm dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-white"
          >
            <LayoutDashboard className="h-4 w-4" /> Vào trang quản lý
          </Link>
        )
      }
      metrics={
        <>
          <div className="rounded-md border border-neutral-100 bg-neutral-50 p-3.5 sm:p-4 dark:border-neutral-800/80 dark:bg-neutral-800/60">
            <span className="block text-[11px] font-medium text-neutral-600 sm:text-xs dark:text-neutral-400">
              {isLandlord ? "Cơ sở quản lý" : "Phòng đang ở"}
            </span>
            <span className="block truncate text-base font-bold text-neutral-950 sm:text-lg dark:text-white">
              {roomDisplay}
            </span>
          </div>

          {isLandlord ? (
            <div className="rounded-md border border-neutral-100 bg-neutral-50 p-3.5 sm:p-4 dark:border-neutral-800/80 dark:bg-neutral-800/60">
              <span className="block text-[11px] font-medium text-neutral-600 sm:text-xs dark:text-neutral-400">
                Tổng số phòng
              </span>
              <span className="text-base font-bold text-neutral-950 sm:text-lg dark:text-white">
                {totalRooms} Phòng
              </span>
            </div>
          ) : hasNoRoom ? null : (
            <div className="rounded-md border border-neutral-100 bg-neutral-50 p-3.5 sm:p-4 dark:border-neutral-800/80 dark:bg-neutral-800/60">
              <span className="block text-[11px] font-medium text-neutral-600 sm:text-xs dark:text-neutral-400">
                Tiền phòng tháng này
              </span>
              <span
                className={`text-base font-bold sm:text-lg ${
                  isPaid
                    ? "text-[#98c379]"
                    : "text-[#e06c75]"
                }`}
              >
                {isPaid ? "Đã thanh toán" : "Chưa thanh toán"}
              </span>
            </div>
          )}

          <div className="rounded-md border border-neutral-100 bg-neutral-50 p-3.5 sm:p-4 dark:border-neutral-800/80 dark:bg-neutral-800/60">
            <span className="block text-[11px] font-medium text-neutral-600 sm:text-xs dark:text-neutral-400">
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

          <div className="rounded-md border border-neutral-100 bg-neutral-50 p-3.5 sm:p-4 dark:border-neutral-800/80 dark:bg-neutral-800/60">
            <span className="block text-[11px] font-medium text-neutral-600 sm:text-xs dark:text-neutral-400">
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
