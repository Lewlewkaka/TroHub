import React from "react";
import { CheckCircle2 } from "lucide-react";

/**
 * Toast thông báo lưu hồ sơ thành công.
 */
export default function ProfileToast({ show, message = "Thông tin cá nhân đã được lưu thành công!" }) {
  if (!show) return null;

  return (
    <div className="flex items-center justify-between rounded-xl bg-neutral-900 p-4 text-white shadow-md dark:bg-neutral-100 dark:text-neutral-900">
      <div className="flex items-center gap-2 text-sm font-medium">
        <CheckCircle2 className="h-5 w-5 text-emerald-400 dark:text-emerald-600" />
        <span>{message}</span>
      </div>
    </div>
  );
}
