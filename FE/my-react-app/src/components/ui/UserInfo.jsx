import React from "react";
import { Bell, Phone, Calendar, DoorClosed, CheckCircle2, XCircle, Wallet } from "lucide-react";

const formatMoney = (value) =>
  `${new Intl.NumberFormat("vi-VN").format(Math.round(Number(value) || 0))} đ`;

export default function UserInformation({ user, actionButton, onClick, onRemind, reminding = false }) {
  if (!user) return null;

  const isLandlord = user.role === "LANDLORD";
  const isPaid = user.thanh_toan === "yes" || user.thanh_toan === true || user.thanh_toan === "paid";
  const hasNoPackage =
    user.thanh_toan === "none" || user.thanh_toan === "no_package" || user.thanh_toan === "NO_PACKAGE";

  const paymentStatus = isPaid
    ? {
        label: isLandlord ? "Đã đóng phí tháng này" : "Đã thanh toán",
        style: "bg-[#98c379]/10 text-[#98c379] border-[#98c379]/30 dark:border-[#98c379]/20",
        icon: CheckCircle2,
      }
    : {
        label: isLandlord ? "Chưa đóng phí tháng này" : "Chưa thanh toán",
        style: "bg-[#e06c75]/10 text-[#e06c75] border-[#e06c75]/30 dark:border-[#e06c75]/20",
        icon: XCircle,
      };

  const PaymentIcon = paymentStatus.icon;
  const avatarUrl = user.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(user.name)}`;

  const roleLabel = user.role === "LANDLORD" ? "Chủ trọ" : user.role === "TENANT" ? "Khách thuê" : "Người dùng";

  return (
    <div
      onClick={onClick}
      className="flex flex-col justify-between rounded-md border border-slate-100 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 shadow-sm hover:shadow-xl dark:hover:shadow-black/40 cursor-pointer hover: hover:-translate-y-1 transition-all duration-300 ease-out"
    >
      <div>
        
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-neutral-800 pb-3 mb-3">
          <div className="flex items-center gap-3">
            <img
              src={avatarUrl}
              alt={user.name}
              className="h-10 w-10 rounded-md bg-slate-50 dark:bg-neutral-800 border border-slate-100 dark:border-neutral-700 object-cover"
            />
            <div>
              <span className="font-bold text-slate-900 dark:text-white text-base block leading-tight">
                {user.name}
              </span>
              <span className="text-xs text-slate-600 dark:text-neutral-400">
                {roleLabel}
              </span>
            </div>
          </div>

          {!hasNoPackage && (
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded border ${paymentStatus.style}`}
            >
              <PaymentIcon className="w-3.5 h-3.5" />
              {paymentStatus.label}
            </span>
          )}
        </div>

        
        <div className="space-y-2 text-xs text-slate-600 dark:text-neutral-400">
          <div className="flex items-center gap-2">
            <DoorClosed className="w-3.5 h-3.5 text-slate-600 dark:text-neutral-500" />
            <span>
              Phòng/Cơ sở: <b className="text-slate-800 dark:text-neutral-200">{user.room_number || "Chưa cập nhật"}</b>
              {user.loaiphong && <span className="ml-1.5 text-slate-600 dark:text-neutral-500 font-normal">({user.loaiphong})</span>}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Phone className="w-3.5 h-3.5 text-slate-600 dark:text-neutral-500" />
            <span className="font-mono text-slate-700 dark:text-neutral-300">
              {user.phone || "Chưa cập nhật"}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Calendar className="w-3.5 h-3.5 text-slate-600 dark:text-neutral-500" />
            <span>Ngày tham gia: <b className="text-slate-700 dark:text-neutral-300">{user.date_in}</b></span>
          </div>

          {isLandlord && (
            <div className="flex items-center gap-2">
              <Wallet className="w-3.5 h-3.5 text-slate-600 dark:text-neutral-500" />
              <span>
                Phí gói hệ thống tháng này:{" "}
                <b className="text-slate-700 dark:text-neutral-300">
                  {user.loaiphong === "Chưa đăng ký gói"
                    ? "Chưa đăng ký gói"
                    : formatMoney(user.monthly_payment)}
                </b>
              </span>
            </div>
          )}
        </div>
      </div>

      
      {(actionButton || onRemind) && (
        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-neutral-800 flex items-center justify-end gap-1">
          {onRemind && (
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                onRemind(user);
              }}
              disabled={reminding}
              title="Gửi thông báo nhắc nợ"
              className="inline-flex cursor-pointer items-center gap-1 rounded-md px-1.5 py-1 text-[11px] font-medium text-slate-500 transition hover:bg-[#e06c75]/10 hover:text-[#c0392b] disabled:cursor-not-allowed disabled:opacity-50 dark:text-neutral-400 dark:hover:text-[#e06c75]"
            >
              <Bell className="h-3 w-3 text-[#e06c75]/70" />
              {reminding ? "Đang gửi" : "Nhắc nợ"}
            </button>
          )}
          {actionButton}
        </div>
      )}
    </div>
  );
}