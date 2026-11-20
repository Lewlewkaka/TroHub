import { ReceiptText, ShieldAlert } from "lucide-react";
import Badge from "../Badge";
import {
  PAYMENT_METHODS,
  PAYMENT_STATUS,
  RISK_LEVELS,
  getRiskLevel,
} from "./payments";

const formatMoney = (value) =>
  `${new Intl.NumberFormat("vi-VN").format(value || 0)}đ`;

export default function PaymentCard({ payment, onOpen, onApprove, onReject }) {
  const level = getRiskLevel(payment.riskScore);
  const risk = RISK_LEVELS[level];
  const status = PAYMENT_STATUS[payment.status];
  const isPending = payment.status === "PENDING";
  const isCritical = level === "CRITICAL";
  const isOverpaid = payment.amount > payment.invoiceTotal;

  return (
    <article
      className={`rounded-md border bg-white p-5 shadow-sm transition dark:bg-neutral-900 ${
        isPending
          ? "border-gray-100 dark:border-neutral-800"
          : "border-gray-100 opacity-70 dark:border-neutral-800"
      }`}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-[#61afef]/10 text-[#61afef]">
            <ReceiptText className="h-5 w-5" strokeWidth={1.6} />
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-bold text-gray-900 dark:text-white">
                {payment.tenant}
              </h3>
              <span className="text-xs text-gray-600 dark:text-gray-400">
                {payment.room}
              </span>
              {!isPending && (
                <Badge variant={status.variant} size="xs">
                  {status.label}
                </Badge>
              )}
            </div>
            <p className="mt-1 text-xs text-gray-600 dark:text-gray-400">
              {payment.house} · {PAYMENT_METHODS[payment.method]} ·{" "}
              {payment.paidAt}
            </p>
          </div>
        </div>

        <div className="shrink-0 text-left sm:text-right">
          <div className="flex items-center gap-1.5 sm:justify-end">
            <ShieldAlert
              className="h-4 w-4"
              style={{ color: risk.color }}
              strokeWidth={1.8}
            />
            <span className="text-sm font-bold" style={{ color: risk.color }}>
              {payment.riskScore}/100
            </span>
          </div>
          <p className="text-[11px] text-gray-600 dark:text-gray-500">
            {risk.label}
          </p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 rounded-md border border-gray-100 bg-gray-50/70 p-3 dark:border-neutral-800 dark:bg-neutral-800/40">
        <div>
          <p className="text-[11px] text-gray-600 dark:text-gray-500">
            Số tiền nhận
          </p>
          <p
            className={`mt-0.5 text-sm font-bold ${
              isOverpaid
                ? "text-[#e06c75]"
                : "text-gray-900 dark:text-white"
            }`}
          >
            {formatMoney(payment.amount)}
          </p>
        </div>
        <div className="text-right">
          <p className="text-[11px] text-gray-600 dark:text-gray-500">
            Tiền hóa đơn
          </p>
          <p className="mt-0.5 text-sm font-bold text-gray-900 dark:text-white">
            {formatMoney(payment.invoiceTotal)}
          </p>
        </div>
      </div>

      <div className="mt-3">
        <div className="h-1.5 overflow-hidden rounded-full bg-gray-100 dark:bg-neutral-800">
          <div
            className="h-full rounded-full"
            style={{
              width: `${payment.riskScore}%`,
              backgroundColor: risk.color,
            }}
          />
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {payment.reasons.length === 0 ? (
          <span className="text-[11px] text-[#98c379]">
            Không phát hiện dấu hiệu bất thường
          </span>
        ) : (
          payment.reasons.map((reason) => (
            <span
              key={reason.rule}
              className="rounded border border-[#e5c07b]/30 bg-[#e5c07b]/10 px-2 py-0.5 text-[11px] text-[#e5c07b]"
            >
              {reason.rule} +{reason.points}
            </span>
          ))
        )}
      </div>

      <div className="mt-4 flex flex-col gap-2 border-t border-gray-50 pt-3 dark:border-neutral-800 sm:flex-row sm:items-center sm:justify-between">
        <span className="text-[11px] text-gray-600 dark:text-gray-500">
          Mã giao dịch {payment.id}
        </span>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onOpen(payment)}
            className="whitespace-nowrap rounded-md bg-gray-100 px-3 py-1.5 text-xs font-semibold text-gray-700 transition hover:bg-gray-200 cursor-pointer dark:bg-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-700"
          >
            Chi tiết
          </button>

          {isPending && (
            <>
              <button
                type="button"
                onClick={() => onReject(payment.id)}
                className="whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold text-gray-600 transition hover:bg-gray-100 cursor-pointer dark:text-neutral-400 dark:hover:bg-neutral-800"
              >
                Từ chối
              </button>
              <button
                type="button"
                onClick={() => onApprove(payment.id)}
                disabled={isCritical}
                title={
                  isCritical
                    ? "Giao dịch nguy hiểm: mở Chi tiết để xem lý do trước khi duyệt"
                    : "Duyệt giao dịch"
                }
                className="whitespace-nowrap rounded-md bg-neutral-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
              >
                Duyệt
              </button>
            </>
          )}
        </div>
      </div>
    </article>
  );
}
