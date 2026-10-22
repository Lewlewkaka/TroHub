import React from "react";
import { Phone, Calendar, DoorClosed, CheckCircle2, XCircle } from "lucide-react";

export default function UserInformation({ user, actionButton, onClick }) {
  if (!user) return null;

  const isPaid = user.thanh_toan === "yes" || user.thanh_toan === true || user.thanh_toan === "paid";

  const paymentStatus = isPaid
    ? {
        label: "Đã thanh toán",
        // Áp dụng Soft UI cho tag trạng thái
        style: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20",
        icon: CheckCircle2,
      }
    : {
        label: "Chưa thanh toán",
        // Đổi màu đỏ gắt sang rose cho sang hơn ở Dark Mode
        style: "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20",
        icon: XCircle,
      };

  const PaymentIcon = paymentStatus.icon;
  const avatarUrl = user.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(user.name)}`;

  // Xác định text hiển thị (Chủ trọ hoặc Khách thuê) thay thế cho phần Tuổi
  const roleLabel = user.role === "LANDLORD" ? "Chủ trọ" : user.role === "TENANT" ? "Khách thuê" : "Người dùng";

  return (
    <div
      onClick={onClick}
      // Đổi gray -> slate (Light) & neutral (Dark)
      className="flex flex-col justify-between rounded-2xl border border-slate-100 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 shadow-sm hover:shadow-xl dark:hover:shadow-black/40 cursor-pointer hover:shadow-slate-200/80 hover:-translate-y-1 transition-all duration-300 ease-out"
    >
      <div>
        {/* Header của Card */}
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-neutral-800 pb-3 mb-3">
          <div className="flex items-center gap-3">
            <img
              src={avatarUrl}
              alt={user.name}
              className="h-10 w-10 rounded-xl bg-slate-50 dark:bg-neutral-800 border border-slate-100 dark:border-neutral-700 object-cover"
            />
            <div>
              <span className="font-bold text-slate-900 dark:text-white text-base block leading-tight">
                {user.name}
              </span>
              <span className="text-xs text-slate-500 dark:text-neutral-400">
                {roleLabel}
              </span>
            </div>
          </div>

          <span
            className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-lg border ${paymentStatus.style}`}
          >
            <PaymentIcon className="w-3.5 h-3.5" />
            {paymentStatus.label}
          </span>
        </div>

        {/* Thông tin chi tiết */}
        <div className="space-y-2 text-xs text-slate-600 dark:text-neutral-400">
          <div className="flex items-center gap-2">
            <DoorClosed className="w-3.5 h-3.5 text-slate-400 dark:text-neutral-500" />
            <span>
              Phòng/Cơ sở: <b className="text-slate-800 dark:text-neutral-200">{user.room_number || "Chưa cập nhật"}</b>
              {user.loaiphong && <span className="ml-1.5 text-slate-400 dark:text-neutral-500 font-normal">({user.loaiphong})</span>}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Phone className="w-3.5 h-3.5 text-slate-400 dark:text-neutral-500" />
            <span className="font-mono text-slate-700 dark:text-neutral-300">
              {user.phone || "Chưa cập nhật"}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Calendar className="w-3.5 h-3.5 text-slate-400 dark:text-neutral-500" />
            <span>Ngày tham gia: <b className="text-slate-700 dark:text-neutral-300">{user.date_in}</b></span>
          </div>
        </div>
      </div>

      {/* Nút thao tác (Dynamic Action) */}
      {actionButton && (
        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-neutral-800 flex justify-end">
          {actionButton}
        </div>
      )}
    </div>
  );
}