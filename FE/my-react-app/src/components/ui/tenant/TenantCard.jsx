import { Bell, Calendar, DoorClosed, Lock, LockOpen, Phone, Wallet } from "lucide-react";

const formatDate = (value) =>
  value ? new Date(value).toLocaleDateString("vi-VN") : "—";

const formatMoney = (value) =>
  `${new Intl.NumberFormat("vi-VN").format(Math.round(Number(value) || 0))} đ`;

export default function TenantCard({
  tenant,
  onOpen,
  onToggleLock,
  canLock = false,
  onRemind,
  reminding = false,
}) {
  const isLocked = tenant.status !== "ACTIVE";
  const avatar =
    tenant.avatar ||
    `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(
      tenant.name || "tenant",
    )}`;

  return (
    <div
      onClick={onOpen}
      className="flex cursor-pointer flex-col justify-between rounded-md border border-slate-100 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg dark:border-neutral-800 dark:bg-neutral-900"
    >
      <div>
        <div className="mb-3 flex items-center justify-between gap-2 border-b border-slate-100 pb-3 dark:border-neutral-800">
          <div className="flex min-w-0 items-center gap-3">
            <img
              src={avatar}
              alt={tenant.name}
              className="h-10 w-10 shrink-0 rounded-md border border-slate-100 bg-slate-50 object-cover dark:border-neutral-700 dark:bg-neutral-800"
            />
            <div className="min-w-0">
              <span className="block truncate text-base font-bold leading-tight text-slate-900 dark:text-white">
                {tenant.name}
              </span>
              <span className="text-xs text-slate-600 dark:text-neutral-400">
                Khách thuê
              </span>
            </div>
          </div>

          <span
            className={`inline-flex shrink-0 items-center gap-1 rounded border px-2.5 py-1 text-xs font-semibold ${
              isLocked
                ? "border-[#e06c75]/30 bg-[#e06c75]/10 text-[#e06c75]"
                : "border-[#98c379]/30 bg-[#98c379]/10 text-[#98c379]"
            }`}
          >
            {isLocked ? "Đã khóa" : "Hoạt động"}
          </span>
        </div>

        <div className="space-y-2 text-xs text-slate-600 dark:text-neutral-400">
          <div className="flex items-center gap-2">
            <DoorClosed className="h-3.5 w-3.5 shrink-0 text-slate-600 dark:text-neutral-500" />
            <span>
              Phòng:{" "}
              <b className="text-slate-800 dark:text-neutral-200">
                {tenant.roomName || "Chưa xếp phòng"}
              </b>
              {tenant.houseName && (
                <span className="ml-1.5 font-normal text-slate-600 dark:text-neutral-500">
                  ({tenant.houseName})
                </span>
              )}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Phone className="h-3.5 w-3.5 shrink-0 text-slate-600 dark:text-neutral-500" />
            <span className="font-mono text-slate-700 dark:text-neutral-300">
              {tenant.phone || "Chưa cập nhật"}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Calendar className="h-3.5 w-3.5 shrink-0 text-slate-600 dark:text-neutral-500" />
            <span>
              Bắt đầu thuê:{" "}
              <b className="text-slate-700 dark:text-neutral-300">
                {formatDate(tenant.startDate)}
              </b>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Wallet className="h-3.5 w-3.5 shrink-0 text-slate-600 dark:text-neutral-500" />
            {!tenant.hasMonthlyInvoice ? (
              <span className="italic text-slate-500 dark:text-neutral-500">
                Chưa có hóa đơn tháng này
              </span>
            ) : tenant.monthlyDue > 0 ? (
              <span className="text-[#e06c75]">
                {tenant.monthlyPaid > 0 && (
                  <>Đã đóng {formatMoney(tenant.monthlyPaid)} · </>
                )}
                Chưa thanh toán · Nợ{" "}
                <b>{formatMoney(tenant.monthlyDue)}</b>
              </span>
            ) : (
              <span>
                Đã đóng tháng này:{" "}
                <b className="text-[#98c379]">
                  {formatMoney(tenant.monthlyPaid)}
                </b>
              </span>
            )}
          </div>
        </div>
      </div>

      <div
        className={`mt-4 flex items-center gap-2 border-t border-slate-100 pt-3 dark:border-neutral-800 ${
          canLock ? "justify-between" : "justify-end"
        }`}
      >
        {canLock && (
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onToggleLock(tenant);
            }}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition ${
              isLocked
                ? "text-[#98c379] hover:bg-[#98c379]/10"
                : "text-[#e06c75] hover:bg-[#e06c75]/10"
            }`}
          >
            {isLocked ? (
              <LockOpen className="h-3.5 w-3.5" />
            ) : (
              <Lock className="h-3.5 w-3.5" />
            )}
            {isLocked ? "Mở khóa" : "Khóa"}
          </button>
        )}

        <div className="flex items-center gap-1">
          {(tenant.paymentStatus === "UNPAID" ||
            tenant.paymentStatus === "OVERDUE") && (
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                onRemind?.(tenant);
              }}
              disabled={reminding}
              title="Gửi thông báo nhắc nợ"
              className="inline-flex cursor-pointer items-center gap-1 rounded-md px-1.5 py-1 text-[11px] font-medium text-slate-500 transition hover:bg-[#e06c75]/10 hover:text-[#c0392b] disabled:cursor-not-allowed disabled:opacity-50 dark:text-neutral-400 dark:hover:text-[#e06c75]"
            >
              <Bell className="h-3 w-3 text-[#e06c75]/70" />
              {reminding ? "Đang gửi" : "Nhắc nợ"}
            </button>
          )}

          <span className="text-xs font-semibold text-slate-600 transition hover:text-neutral-900 dark:text-neutral-500 dark:hover:text-neutral-300">
            Chi tiết ➔
          </span>
        </div>
      </div>
    </div>
  );
}
