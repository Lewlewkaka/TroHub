import React from "react";
import { fmtMoney } from "./profileFormat";

/**
 * Tab "Lịch sử hóa đơn" dành cho Tenant.
 */
export default function ProfileInvoicesTab({ invoices }) {
  return (
    <div className="w-full space-y-4 rounded-2xl border border-neutral-200/80 bg-white p-6 shadow-xs sm:p-7 dark:border-neutral-800 dark:bg-neutral-900">
      <div className="border-b border-neutral-100 pb-4 dark:border-neutral-800">
        <h3 className="text-base font-bold text-neutral-950 sm:text-lg dark:text-white">
          Lịch sử hóa đơn phòng ({invoices.length})
        </h3>
        <p className="text-xs text-neutral-500 sm:text-sm dark:text-neutral-400">
          Theo dõi tiền phòng và tình trạng đóng tiền qua các tháng
        </p>
      </div>

      {invoices.length === 0 ? (
        <div className="p-8 text-center text-xs text-neutral-500 sm:text-sm">
          Chưa có hóa đơn nào được tạo cho phòng của bạn.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-neutral-200 text-[11px] uppercase tracking-wider text-neutral-500 dark:border-neutral-700">
                <th className="px-4 py-3">Mã hóa đơn</th>
                <th className="px-4 py-3">Kỳ hóa đơn</th>
                <th className="px-4 py-3">Tổng tiền</th>
                <th className="px-4 py-3">Đã thanh toán</th>
                <th className="px-4 py-3">Trạng thái</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 font-medium dark:divide-neutral-800">
              {invoices.map((inv) => {
                const isInvPaid = inv.status === "PAID";
                return (
                  <tr
                    key={inv.id}
                    className="hover:bg-neutral-50/50 dark:hover:bg-neutral-800/40"
                  >
                    <td className="px-4 py-3 font-mono font-bold text-neutral-700 dark:text-neutral-300">
                      INV-{inv.id?.slice(0, 8)}
                    </td>
                    <td className="px-4 py-3 font-semibold text-neutral-900 dark:text-white">
                      Tháng {inv.billingMonth}
                    </td>
                    <td className="px-4 py-3 font-bold text-neutral-900 dark:text-white">
                      {fmtMoney(inv.totalAmount)}
                    </td>
                    <td className="px-4 py-3 text-neutral-600 dark:text-neutral-400">
                      {fmtMoney(inv.amountPaid)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-bold ${
                          isInvPaid
                            ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400"
                            : "border-rose-200 bg-rose-50 text-rose-700 dark:bg-rose-950 dark:text-rose-400"
                        }`}
                      >
                        {isInvPaid ? "Đã thanh toán" : "Chưa thanh toán"}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
