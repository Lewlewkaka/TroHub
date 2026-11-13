import React from "react";
import { CheckCircle2 } from "lucide-react";

export default function BookingSuccessState({
  fullName,
  phone,
  onReset,
}) {
  return (
    <div className="p-5 rounded-md bg-emerald-50 dark:bg-[#98c379]/10 border border-emerald-200 dark:border-[#98c379]/25 space-y-3 text-center">
      <div className="flex h-12 w-12 rounded-full bg-emerald-100 text-emerald-600 dark:bg-[#98c379]/10 dark:text-[#98c379] items-center justify-center mx-auto">
        <CheckCircle2 className="w-7 h-7" />
      </div>
      <h3 className="text-base font-bold text-emerald-900 dark:text-[#98c379]">
        Gửi yêu cầu thành công!
      </h3>
      <p className="text-xs text-emerald-700 dark:text-[#98c379] leading-relaxed">
        Cảm ơn bạn <b>{fullName || "bạn"}</b>. Bộ phận tư vấn của TrọHub sẽ liên
        hệ qua số Zalo <b>{phone}</b> trong ít phút tới.
      </p>
      <button
        type="button"
        onClick={onReset}
        className="mt-2 text-xs font-semibold text-emerald-700 dark:text-[#98c379] hover:underline cursor-pointer"
      >
        Gửi yêu cầu khác
      </button>
    </div>
  );
}
