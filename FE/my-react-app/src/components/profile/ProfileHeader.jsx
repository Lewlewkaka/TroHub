import React from "react";
import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import Badge from "../ui/Badge";

/**
 * Phần breadcrumb + tiêu đề + badge xác thực của trang hồ sơ.
 */
export default function ProfileHeader({
  isDashboard,
  dashboardLink,
  isLandlord,
  cccdVerified,
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <div className="flex items-center gap-2 text-xs font-semibold text-neutral-500 dark:text-neutral-400">
          {isDashboard ? (
            <Link
              to={dashboardLink}
              className="transition hover:text-neutral-900 dark:hover:text-white"
            >
              Trang quản trị
            </Link>
          ) : (
            <Link
              to="/"
              className="transition hover:text-neutral-900 dark:hover:text-white"
            >
              Trang chủ
            </Link>
          )}
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="text-neutral-800 dark:text-neutral-200">
            {isDashboard ? "Tài khoản & Cá nhân" : "Thông tin cá nhân"}
          </span>
        </div>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-neutral-950 sm:text-3xl dark:text-white">
          Hồ sơ cá nhân Trọ Hub
        </h1>
        <p className="text-xs text-neutral-500 sm:text-sm dark:text-neutral-400">
          Quản lý thông tin định danh, chi nhánh vận hành và gói dịch vụ
        </p>
      </div>

      <div className="flex items-center gap-2.5">
        <Badge variant="neutral" size="md" dot>
          {cccdVerified ? "Đã xác thực CCCD" : "Chưa xác thực"}
        </Badge>
        <span className="inline-flex items-center rounded-lg bg-neutral-900 px-3.5 py-1.5 text-xs font-bold text-white shadow-xs dark:bg-neutral-100 dark:text-neutral-900">
          {isLandlord ? "Gói Pro Doanh Nghiệp" : "Thành viên TrọHub"}
        </span>
      </div>
    </div>
  );
}
