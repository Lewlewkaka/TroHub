import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertCircle,
  Building2,
  CalendarDays,
  DoorClosed,
  ExternalLink,
  Loader2,
  Mail,
  Phone,
  Receipt,
  UserRound,
  Wallet,
  X,
} from "lucide-react";
import { ROOM_STATUS_CONFIG } from "./roomStatus";

const fmtMoney = (value) =>
  `${Number(value || 0).toLocaleString("vi-VN")} đ`;

const fmtDate = (value) =>
  value ? new Date(value).toLocaleDateString("vi-VN") : "—";

const getInitials = (name) =>
  (name || "")
    .trim()
    .split(/\s+/)
    .slice(-2)
    .map((word) => word[0])
    .join("")
    .toUpperCase() || "?";

const INVOICE_STATUS = {
  PAID: {
    label: "Đã trả",
    style:
      "border-[#98c379]/30 bg-[#98c379]/10 text-[#98c379] dark:border-[#98c379]/25",
  },
  PARTIAL: {
    label: "Trả một phần",
    style:
      "border-[#e5c07b]/30 bg-[#e5c07b]/10 text-[#e5c07b] dark:border-[#e5c07b]/25",
  },
  UNPAID: {
    label: "Chưa trả",
    style:
      "border-[#e06c75]/30 bg-[#e06c75]/10 text-[#e06c75] dark:border-[#e06c75]/25",
  },
};

function SectionTitle({ icon: Icon, title, hint }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h3 className="flex items-center gap-2 text-sm font-bold text-neutral-900 dark:text-white">
        <Icon className="h-4 w-4 text-neutral-500 dark:text-neutral-400" />
        {title}
      </h3>
      {hint && (
        <span className="text-[11px] font-medium text-neutral-600 dark:text-neutral-400">
          {hint}
        </span>
      )}
    </div>
  );
}

function StatTile({ label, value, sub, tone = "default" }) {
  const valueClass =
    tone === "danger"
      ? "text-[#e06c75]"
      : tone === "success"
        ? "text-[#98c379]"
        : "text-neutral-900 dark:text-white";

  return (
    <div className="rounded-md border border-neutral-100 bg-neutral-50/70 p-3 dark:border-neutral-800 dark:bg-neutral-800/40">
      <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-600 dark:text-neutral-500">
        {label}
      </p>
      <p className={`mt-1 text-sm font-bold ${valueClass}`}>{value}</p>
      {sub && (
        <p className="mt-0.5 text-[10px] text-neutral-600 dark:text-neutral-500">
          {sub}
        </p>
      )}
    </div>
  );
}

export default function RoomQuickViewModal({
  room,
  summary,
  loading,
  error,
  onClose,
}) {
  const navigate = useNavigate();
  const data = summary?.room || room;
  const contract = summary?.contract || null;
  const tenants = summary?.tenants || [];
  const invoices = summary?.invoices || [];
  const stats = summary?.stats || {};
  const statusConfig = ROOM_STATUS_CONFIG[data?.status] || {
    label: data?.status || "—",
    style:
      "border-neutral-200 bg-neutral-100 text-neutral-700 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-300",
  };

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  if (!data) return null;

  const daysLeft = contract?.daysLeft;
  const contractLabel =
    daysLeft === null || daysLeft === undefined
      ? "Chưa có hợp đồng"
      : daysLeft < 0
        ? `Hết hạn ${Math.abs(daysLeft)} ngày`
        : daysLeft === 0
          ? "Hết hạn hôm nay"
          : `Còn ${daysLeft} ngày`;
  const contractTone =
    daysLeft === null || daysLeft === undefined
      ? "default"
      : daysLeft < 0
        ? "danger"
        : daysLeft <= 30
          ? "danger"
          : "success";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`Thông tin nhanh phòng ${data.name}`}
    >
      <div
        className="absolute inset-0 bg-neutral-900/50 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-lg border border-neutral-200 bg-white shadow-2xl dark:border-neutral-800 dark:bg-neutral-900">
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-neutral-100 p-5 sm:p-6 dark:border-neutral-800">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300">
              <DoorClosed className="h-5 w-5" strokeWidth={1.7} />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-bold text-neutral-900 dark:text-white">
                  {data.name}
                </h2>
                <span
                  className={`rounded border px-2 py-0.5 text-[10px] font-semibold ${statusConfig.style}`}
                >
                  {statusConfig.label}
                </span>
              </div>
              <p className="mt-1 flex items-center gap-1.5 text-xs text-neutral-600 dark:text-neutral-400">
                <Building2 className="h-3.5 w-3.5" />
                {data.houseName || "Chưa xác định dãy trọ"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-800 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-100"
            aria-label="Đóng"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-5 sm:p-6">
          {loading ? (
            <div className="flex flex-col items-center justify-center gap-2 py-14 text-sm text-neutral-600 dark:text-neutral-400">
              <Loader2 className="h-6 w-6 animate-spin text-[#61afef]" />
              Đang tải thông tin phòng...
            </div>
          ) : error ? (
            <div className="flex items-start gap-2 rounded-md border border-[#e06c75]/30 bg-[#e06c75]/10 p-3 text-xs text-[#e06c75]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              {error}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <StatTile
                  label="Giá thuê"
                  value={fmtMoney(data.price)}
                  sub="/ tháng"
                />
                <StatTile
                  label="Tiền cọc"
                  value={fmtMoney(contract?.deposit ?? data.deposit)}
                />
                <StatTile
                  label="Diện tích"
                  value={data.area ? `${data.area} m²` : "—"}
                  sub={
                    data.capacity ? `Tối đa ${data.capacity} người` : undefined
                  }
                />
                <StatTile
                  label="Hợp đồng"
                  value={contractLabel}
                  tone={contractTone}
                  sub={
                    contract
                      ? `${fmtDate(contract.startDate)} → ${fmtDate(contract.endDate)}`
                      : undefined
                  }
                />
              </div>

              {stats.unpaidAmount > 0 && (
                <div className="flex items-start gap-2 rounded-md border border-[#e06c75]/30 bg-[#e06c75]/10 px-4 py-3 text-xs text-[#e06c75]">
                  <Wallet className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>
                    <b>{stats.unpaidCount} hoá đơn chưa thanh toán</b>
                    {" · "}
                    <b>{fmtMoney(stats.unpaidAmount)}</b>
                  </span>
                </div>
              )}

              <section className="space-y-2.5">
                <SectionTitle
                  icon={UserRound}
                  title="Người thuê hiện tại"
                  hint={
                    contract
                      ? `${fmtDate(contract.startDate)} → ${fmtDate(contract.endDate)}`
                      : null
                  }
                />

                {tenants.length === 0 ? (
                  <div className="rounded-md border border-dashed border-neutral-200 bg-neutral-50/60 px-4 py-6 text-center text-xs text-neutral-600 dark:border-neutral-700 dark:bg-neutral-800/30 dark:text-neutral-400">
                    {contract
                      ? "Hợp đồng chưa gắn người thuê."
                      : "Phòng chưa có hợp đồng đang hiệu lực."}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {tenants.map((tenant) => (
                      <div
                        key={tenant.tenantId}
                        className="rounded-md border border-neutral-100 bg-white p-3.5 dark:border-neutral-800 dark:bg-neutral-800/40"
                      >
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#61afef]/15 text-xs font-bold text-[#2b6cb0] dark:text-[#61afef]">
                            {getInitials(tenant.name)}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <p className="truncate text-sm font-bold text-neutral-900 dark:text-white">
                                {tenant.name}
                              </p>
                              {tenant.isMainTenant && (
                                <span className="shrink-0 rounded border border-[#61afef]/30 bg-[#61afef]/10 px-1.5 py-0.5 text-[9px] font-bold text-[#2b6cb0] dark:text-[#61afef]">
                                  Chính
                                </span>
                              )}
                            </div>
                            <p className="text-[10px] text-neutral-600 dark:text-neutral-500">
                              {tenant.isMainTenant
                                ? "Người thuê chính"
                                : "Người ở cùng"}
                            </p>
                          </div>
                        </div>

                        <div className="mt-2.5 space-y-1 text-[11px]">
                          <a
                            href={`tel:${tenant.phone}`}
                            className="flex items-center gap-1.5 text-neutral-700 transition hover:text-[#61afef] dark:text-neutral-300"
                          >
                            <Phone className="h-3 w-3 shrink-0" />
                            <span className="truncate">{tenant.phone}</span>
                          </a>
                          <a
                            href={`mailto:${tenant.email}`}
                            className="flex items-center gap-1.5 text-neutral-700 transition hover:text-[#61afef] dark:text-neutral-300"
                          >
                            <Mail className="h-3 w-3 shrink-0" />
                            <span className="truncate">{tenant.email}</span>
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              <section className="space-y-2.5">
                <SectionTitle
                  icon={Receipt}
                  title="Lịch sử hoá đơn"
                  hint={`${stats.invoiceCount || 0} hoá đơn`}
                />

                {invoices.length === 0 ? (
                  <div className="rounded-md border border-dashed border-neutral-200 bg-neutral-50/60 px-4 py-6 text-center text-xs text-neutral-600 dark:border-neutral-700 dark:bg-neutral-800/30 dark:text-neutral-400">
                    Phòng chưa có hoá đơn nào.
                  </div>
                ) : (
                  <div className="overflow-x-auto rounded-md border border-neutral-100 dark:border-neutral-800">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-neutral-50/80 text-[10px] uppercase tracking-wider text-neutral-600 dark:bg-neutral-800/50 dark:text-neutral-500">
                        <tr>
                          <th className="px-3 py-2 font-semibold">Kỳ</th>
                          <th className="px-3 py-2 font-semibold">Tổng tiền</th>
                          <th className="px-3 py-2 font-semibold">Đã trả</th>
                          <th className="px-3 py-2 font-semibold">Trạng thái</th>
                          <th className="px-3 py-2 font-semibold">Minh chứng</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
                        {invoices.slice(0, 6).map((invoice) => {
                          const status =
                            INVOICE_STATUS[invoice.status] ||
                            INVOICE_STATUS.UNPAID;
                          return (
                            <tr
                              key={invoice.id}
                              className="text-neutral-700 dark:text-neutral-300"
                            >
                              <td className="whitespace-nowrap px-3 py-2 font-semibold">
                                Tháng {invoice.billingMonth}
                              </td>
                              <td className="whitespace-nowrap px-3 py-2">
                                {fmtMoney(invoice.totalAmount)}
                              </td>
                              <td className="whitespace-nowrap px-3 py-2">
                                {fmtMoney(invoice.amountPaid)}
                              </td>
                              <td className="whitespace-nowrap px-3 py-2">
                                <span
                                  className={`rounded border px-1.5 py-0.5 text-[9px] font-bold ${status.style}`}
                                >
                                  {status.label}
                                </span>
                              </td>
                              <td className="whitespace-nowrap px-3 py-2">
                                {invoice.paymentProof ? (
                                  <a
                                    href={invoice.paymentProof}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="font-semibold text-[#61afef] underline underline-offset-2 hover:text-[#2b6cb0]"
                                  >
                                    Xem
                                  </a>
                                ) : (
                                  <span className="text-neutral-400 dark:text-neutral-600">
                                    —
                                  </span>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}

                {invoices.length > 6 && (
                  <p className="text-[11px] text-neutral-600 dark:text-neutral-400">
                    Còn {invoices.length - 6} hoá đơn cũ hơn — mở chi tiết phòng
                    để xem đầy đủ.
                  </p>
                )}
              </section>
            </>
          )}
        </div>

        <div className="flex shrink-0 items-center justify-between gap-3 border-t border-neutral-100 p-4 sm:px-6 dark:border-neutral-800">
          <div className="hidden items-center gap-1.5 text-[10px] text-neutral-500 sm:flex dark:text-neutral-500">
            <CalendarDays className="h-3.5 w-3.5" />
            Nhấn Esc để đóng
          </div>
          <div className="flex w-full items-center justify-end gap-2 sm:w-auto">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-md px-3.5 py-2 text-xs font-semibold text-neutral-600 transition hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800"
            >
              Đóng
            </button>
            <button
              type="button"
              onClick={() => navigate(`/rooms-info/${data.id}`)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-neutral-900 px-4 py-2 text-xs font-bold text-white transition hover:bg-neutral-800 active:scale-[0.99] dark:border dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100 dark:hover:bg-neutral-700"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Mở chế độ xem
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
