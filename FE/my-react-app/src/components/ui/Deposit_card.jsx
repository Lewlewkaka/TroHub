import React from "react";
import { ShieldCheck } from "lucide-react";

const formatMoney = (value) => {
  if (typeof value === "number") {
    return `${value.toLocaleString("vi-VN")} đ`;
  }
  return value || "0 đ";
};

/**
 * DepositCard: Khối "Chi phí khi thuê" — tổng tiền cần chuẩn bị khi nhận phòng.
 */
export default function DepositCard({ money }) {
  if (!money) return null;

  return (
    <section className="mb-8">
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-emerald-700/80 dark:text-emerald-400">
            Thanh toán rõ ràng
          </p>
          <h2 className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
            Chi phí khi thuê
          </h2>
        </div>

        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400">
          <ShieldCheck className="h-5 w-5" />
        </div>
      </div>

      <div className="rounded-2xl border border-emerald-100 bg-gradient-to-r from-emerald-50 via-emerald-50/60 to-orange-50/80 p-6 dark:border-emerald-900/40 dark:from-emerald-950/40 dark:via-neutral-900 dark:to-orange-950/20">
        <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-800/70 dark:text-emerald-300/80">
          Cần chuẩn bị khi nhận phòng
        </p>
        <p className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          {formatMoney(money)}
        </p>
        <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
          Gồm tháng đầu và tiền cọc; chưa cộng chi phí theo mức sử dụng.
        </p>
      </div>
    </section>
  );
}
