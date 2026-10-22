import React, { useState } from "react";
import { CheckCircle2 } from "lucide-react";

export default function BookingFormWidget({ 
  roomName = "Phòng 203", 
  supportPhone = "0355430074", 
  onSubmitSuccess 
}) {
  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    note: `Tôi muốn xem ${roomName}.`,
    agreed: true,
  });
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [formLoading, setFormLoading] = useState(false);

  const handleBookingSubmit = (e) => {
    e.preventDefault();
    if (!formData.phone.trim()) {
      alert("Vui lòng nhập số điện thoại dùng trên Zalo.");
      return;
    }
    setFormLoading(true);
    setTimeout(() => {
      setFormLoading(false);
      setFormSubmitted(true);
      if (onSubmitSuccess) onSubmitSuccess(formData);
    }, 600);
  };

  return (
    <div className="rounded-3xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-7 shadow-lg shadow-slate-200/50 dark:shadow-none space-y-5">
      {/* Header của Widget */}
      <div>
        {/* <span className="text-[11px] font-bold tracking-widest text-teal-600 dark:text-teal-400 uppercase block">
          BƯỚC 1 · YÊU CẦU XEM PHÒNG
        </span> */}
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-1">
          Bạn muốn ghé xem {roomName}?
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
          Bạn để lại số điện thoại đang dùng trên Zalo. Sau một bước xác thực ngắn, TrọHub sẽ kiểm tra lại phòng và liên hệ để cùng bạn chọn giờ xem phù hợp.
        </p>
      </div>

      {formSubmitted ? (
        /* Trạng thái Gửi Thành Công */
        <div className="p-5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 space-y-3 text-center">
          <div className="flex h-12 w-12 rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-900/60 dark:text-emerald-400 items-center justify-center mx-auto">
            <CheckCircle2 className="w-7 h-7" />
          </div>
          <h3 className="text-base font-bold text-emerald-900 dark:text-emerald-300">
            Gửi yêu cầu thành công!
          </h3>
          <p className="text-xs text-emerald-700 dark:text-emerald-400 leading-relaxed">
            Cảm ơn bạn <b>{formData.fullName || "bạn"}</b>. Bộ phận tư vấn của TrọHub sẽ liên hệ qua số Zalo <b>{formData.phone}</b> trong ít phút tới.
          </p>
          <button
            type="button"
            onClick={() => {
              setFormSubmitted(false);
              setFormData((prev) => ({ ...prev, fullName: "", phone: "" }));
            }}
            className="mt-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300 hover:underline cursor-pointer"
          >
            Gửi yêu cầu khác
          </button>
        </div>
      ) : (
        /* Form Điền Thông Tin */
        <form onSubmit={handleBookingSubmit} className="space-y-4 text-xs sm:text-sm">
          {/* Họ và tên */}
          <div className="space-y-1.5">
            <label className="font-semibold text-slate-700 dark:text-slate-300 block">
              Họ và tên
            </label>
            <input
              type="text"
              value={formData.fullName}
              onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
              placeholder="Nhập họ và tên..."
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/80 px-3.5 py-2.5 text-slate-900 dark:text-slate-100 placeholder-slate-400 outline-none focus:border-teal-600 focus:bg-white dark:focus:bg-slate-900 focus:ring-2 focus:ring-teal-600/20 transition"
            />
          </div>

          {/* Số điện thoại Zalo */}
          <div className="space-y-1.5">
            <label className="font-semibold text-slate-700 dark:text-slate-300 block">
              Số điện thoại dùng trên Zalo <span className="text-red-500">*</span>
            </label>
            <input
              id="booking-phone-input"
              type="tel"
              required
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              placeholder="09xx xxx xxx"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/80 px-3.5 py-2.5 text-slate-900 dark:text-slate-100 placeholder-slate-400 outline-none focus:border-teal-600 focus:bg-white dark:focus:bg-slate-900 focus:ring-2 focus:ring-teal-600/20 transition"
            />
          </div>

          {/* Ghi chú */}
          <div className="space-y-1.5">
            <label className="font-semibold text-slate-700 dark:text-slate-300 block">
              Ghi chú
            </label>
            <textarea
              rows={3}
              value={formData.note}
              onChange={(e) => setFormData({ ...formData, note: e.target.value })}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/80 p-3 text-slate-900 dark:text-slate-100 placeholder-slate-400 outline-none focus:border-teal-600 focus:bg-white dark:focus:bg-slate-900 focus:ring-2 focus:ring-teal-600/20 transition resize-none"
            />
          </div>

          {/* Checkbox điều khoản */}
          <div className="flex items-start gap-2.5 pt-1">
            <input
              type="checkbox"
              id="policy-agree"
              required
              checked={formData.agreed}
              onChange={(e) => setFormData({ ...formData, agreed: e.target.checked })}
              className="h-4 w-4 mt-0.5 rounded border-slate-300 text-teal-600 focus:ring-teal-500 transition cursor-pointer"
            />
            <label htmlFor="policy-agree" className="text-[11px] text-slate-500 dark:text-slate-400 leading-normal cursor-pointer select-none">
              Tôi đồng ý để TrọHub xử lý thông tin và liên hệ về nhu cầu tìm phòng này theo{" "}
              <span className="text-slate-700 dark:text-slate-300 underline font-medium">Chính sách bảo mật</span>,
              đồng thời xác nhận đã đọc{" "}
              <span className="text-slate-700 dark:text-slate-300 underline font-medium">Điều khoản sử dụng</span>.
            </label>
          </div>

          {/* Cloudflare Badge */}
          <div className="flex items-center justify-between p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/40 select-none">
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 className="w-5 h-5 text-emerald-500" />
              <span>Thành công!</span>
            </div>
            <div className="flex flex-col items-end text-[10px] text-slate-400 dark:text-slate-500">
              <span className="font-bold tracking-wider text-slate-500 dark:text-slate-400">CLOUDFLARE</span>
              <span>Quyền riêng tư · Giúp đỡ</span>
            </div>
          </div>

          {/* Nút Submit */}
          <button
            type="submit"
            disabled={formLoading}
            className="w-full py-3.5 px-4 rounded-xl font-bold text-white bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 active:scale-[0.99] shadow-md shadow-emerald-900/20 transition disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2 text-sm uppercase tracking-wider"
          >
            {formLoading ? (
              <span className="inline-block h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <span>Tiếp tục</span>
            )}
          </button>
        </form>
      )}

      {/* Hotline & Hỗ trợ */}
      <div className="pt-3 border-t border-slate-100 dark:border-slate-800 text-center text-xs text-slate-500 dark:text-slate-400 flex items-center justify-center gap-3">
        <span>Bạn cần chúng tôi hỗ trợ?</span>
        <a
          href={`tel:${supportPhone}`}
          className="font-bold text-slate-800 dark:text-slate-200 hover:text-teal-600 dark:hover:text-teal-400 transition"
        >
          {supportPhone}
        </a>
        <span>·</span>
        <a
          href={`https://zalo.me/${supportPhone}`}
          target="_blank"
          rel="noreferrer"
          className="font-bold text-teal-600 dark:text-teal-400 hover:underline"
        >
          Nhắn Zalo
        </a>
      </div>
    </div>
  );
}