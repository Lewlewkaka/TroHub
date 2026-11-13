import React from "react";
import { CheckCircle2 } from "lucide-react";

const inputClass =
  "w-full rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/80 px-3.5 py-2.5 text-slate-900 dark:text-slate-100 placeholder-slate-400 outline-none focus:border-teal-600 focus:bg-white dark:focus:bg-slate-900 focus:ring-2 focus:ring-teal-600/20 dark:focus:border-[#56b6c2] dark:focus:ring-[#56b6c2]/25 transition";

export default function BookingFormFields({
  formData,
  phoneError,
  formLoading,
  onChange,
  onSubmit,
}) {
  return (
    <form onSubmit={onSubmit} className="space-y-4 text-xs sm:text-sm">
      <div className="space-y-1.5">
        <label className="font-semibold text-slate-700 dark:text-slate-300 block">
          Họ và tên
        </label>
        <input
          type="text"
          value={formData.fullName}
          onChange={(e) => onChange("fullName", e.target.value)}
          placeholder="Nhập họ và tên..."
          className={inputClass}
        />
      </div>

      <div className="space-y-1.5">
        <label className="font-semibold text-slate-700 dark:text-slate-300 block">
          Số điện thoại dùng trên Zalo <span className="text-red-500 dark:text-[#e06c75]">*</span>
        </label>
        <input
          id="booking-phone-input"
          type="tel"
          required
          value={formData.phone}
          onChange={(e) => onChange("phone", e.target.value)}
          placeholder="09xx xxx xxx"
          aria-invalid={Boolean(phoneError)}
          className={`${inputClass} ${
            phoneError
              ? "border-red-400 dark:border-[#e06c75]/25 focus:border-red-500 focus:ring-red-500/20 dark:focus:border-[#e06c75] dark:focus:ring-[#e06c75]/25"
              : ""
          }`}
        />
        {phoneError && (
          <p className="text-[11px] font-semibold text-red-600 dark:text-[#e06c75]">
            {phoneError}
          </p>
        )}
      </div>

      <div className="space-y-1.5">
        <label className="font-semibold text-slate-700 dark:text-slate-300 block">
          Ghi chú
        </label>
        <textarea
          rows={3}
          value={formData.note}
          onChange={(e) => onChange("note", e.target.value)}
          className={`${inputClass} resize-none`}
        />
      </div>

      <div className="flex items-start gap-2.5 pt-1">
        <input
          type="checkbox"
          id="policy-agree"
          required
          checked={formData.agreed}
          onChange={(e) => onChange("agreed", e.target.checked)}
          className="h-4 w-4 mt-0.5 rounded border-slate-300 text-teal-600 focus:ring-teal-500 dark:text-[#56b6c2] dark:focus:ring-[#56b6c2] transition cursor-pointer"
        />
        <label
          htmlFor="policy-agree"
          className="text-[11px] text-slate-500 dark:text-slate-400 leading-normal cursor-pointer select-none"
        >
          Tôi đồng ý để TrọHub xử lý thông tin và liên hệ về nhu cầu tìm phòng
          này theo{" "}
          <span className="text-slate-700 dark:text-slate-300 underline font-medium">
            Chính sách bảo mật
          </span>
          , đồng thời xác nhận đã đọc{" "}
          <span className="text-slate-700 dark:text-slate-300 underline font-medium">
            Điều khoản sử dụng
          </span>
          .
        </label>
      </div>

      <div className="flex items-center justify-between p-3 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/40 select-none">
        <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-[#98c379]">
          <CheckCircle2 className="w-5 h-5 text-emerald-500 dark:text-[#98c379]" />
          <span>Thành công!</span>
        </div>
        <div className="flex flex-col items-end text-[10px] text-slate-400 dark:text-slate-500">
          <span className="font-bold tracking-wider text-slate-500 dark:text-slate-400">
            CLOUDFLARE
          </span>
          <span>Quyền riêng tư · Giúp đỡ</span>
        </div>
      </div>

      <button
        type="submit"
        disabled={formLoading}
        className="w-full py-3.5 px-4 rounded-md font-bold text-white bg-indigo-600 hover:bg-indigo-700 active:scale-[0.99] shadow-md shadow-indigo-900/20 transition disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2 text-sm uppercase tracking-wider dark:bg-[#8296d2] dark:text-neutral-950 dark:hover:bg-[#8296d2]/85"
      >
        {formLoading ? (
          <span className="inline-block h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
        ) : (
          <span>Tiếp tục</span>
        )}
      </button>
    </form>
  );
}
