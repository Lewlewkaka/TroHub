import React from "react";
import { fmtMoney } from "./profileFormat";

export default function ProfileInvoicesTab({ invoices, onPay }) {
  return (
    <div className="w-full space-y-4 rounded-md border border-neutral-200/80 bg-white p-6 shadow-xs sm:p-7 dark:border-neutral-800 dark:bg-neutral-900">
      <div className="border-b border-neutral-100 pb-4 dark:border-neutral-800">
        <h3 className="text-base font-bold text-neutral-950 sm:text-lg dark:text-white">
          Lịch sử hóa đơn phòng ({invoices.length})
        </h3>
        <p className="text-xs text-neutral-600 sm:text-sm dark:text-neutral-400">
          Theo dõi tiền phòng và tình trạng đóng tiền qua các tháng
        </p>
      </div>

      {invoices.length === 0 ? (
        <div className="p-8 text-center text-xs text-neutral-600 dark:text-neutral-500 sm:text-sm">
          Chưa có hóa đơn nào được tạo cho phòng của bạn.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-neutral-200 text-[11px] uppercase tracking-wider text-neutral-600 dark:text-neutral-500 dark:border-neutral-700">
                <th className="px-4 py-3">Mã hóa đơn</th>
                <th className="px-4 py-3">Kỳ hóa đơn</th>
                <th className="px-4 py-3">Phòng</th>
                <th className="px-4 py-3">Tổng tiền</th>
                <th className="px-4 py-3">Đã thanh toán</th>
                <th className="px-4 py-3">Trạng thái</th>
                <th className="px-4 py-3">Thao tác</th>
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
                    <td className="px-4 py-3 text-neutral-600 dark:text-neutral-400">
                      {inv.room?.name || inv.roomName || "—"}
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
                            ? "border-[#98c379]/30 bg-[#98c379]/10 text-[#98c379]"
                            : "border-[#e06c75]/30 bg-[#e06c75]/10 text-[#e06c75]"
                        }`}
                      >
                        {isInvPaid ? "Đã thanh toán" : "Chưa thanh toán"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {isInvPaid ? (
                        inv.paymentProof ? (
                          <a
                            href={inv.paymentProof}
                            target="_blank"
                            rel="noreferrer"
                            className="text-[10px] font-semibold text-[#61afef] underline underline-offset-2 hover:text-[#2b6cb0]"
                          >
                            Xem minh chứng
                          </a>
                        ) : (
                          <span className="text-[10px] text-[#98c379] font-medium">
                            Đã xong
                          </span>
                        )
                      ) : (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onPay?.();
                          }}
                          className="rounded-md bg-neutral-900 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-neutral-800 active:scale-[0.98] dark:border dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100 dark:hover:bg-neutral-700"
                        >
                          Thanh toán
                        </button>
                      )}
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
