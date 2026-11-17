import React from "react";
import { ShieldCheck } from "lucide-react";

const formatMoney = (value) => {
  if (typeof value === "number") {
    return `${value.toLocaleString("vi-VN")} đ`;
  }
  return value || "0 đ";
};

export default function DepositCard({ money }) {
  if (!money) return null;

  return (
    <section className="mb-8">
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#98c379]/80">
            Thanh toán rõ ràng
          </p>
          <h2 className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
            Chi phí khi thuê
          </h2>
        </div>

        <ShieldCheck className="h-6 w-6 shrink-0 text-[#2f7d32] dark:text-[#98c379]" strokeWidth={1.6} />
      </div>

      <div className="rounded-md border border-[#98c379]/30 bg-gradient-to-r from-[#98c379]/10 via-[#98c379]/10 to-[#d19a66]/10 p-6 dark:via-neutral-900 dark:to-[#d19a66]/20">
        <p className="text-[11px] font-bold uppercase tracking-wider text-[#98c379]/70">
          Cần chuẩn bị khi nhận phòng
        </p>
        <p className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          {formatMoney(money)}
        </p>
        <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400">
          Gồm tháng đầu và tiền cọc; chưa cộng chi phí theo mức sử dụng.
        </p>
      </div>
    </section>
  );
}
