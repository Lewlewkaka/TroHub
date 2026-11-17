import React, { useEffect } from "react";
import { CheckCircle2, X } from "lucide-react";

export default function BookingSuccessModal({ open, onClose, roomName, priceDisplay }) {
  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose?.();
    };

    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="booking-success-title"
        className="relative w-full max-w-md rounded-md border border-[#98c379]/30 bg-white p-6 text-center shadow-2xl dark:bg-neutral-900 sm:p-8"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng"
          className="absolute right-4 top-4 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-neutral-600 dark:text-neutral-400 transition hover:bg-neutral-100 hover:text-neutral-900 dark:hover:bg-neutral-800 dark:hover:text-neutral-200"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#98c379]/10 text-[#98c379]">
          <CheckCircle2 className="h-9 w-9" />
        </div>

        <h2
          id="booking-success-title"
          className="mt-4 text-xl font-bold text-neutral-900 dark:text-white"
        >
          Bạn đã đặt phòng thành công!
        </h2>

        <p className="mt-2 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
          Yêu cầu đặt{" "}
          <span className="font-semibold text-neutral-800 dark:text-neutral-200">
            {roomName || "phòng này"}
          </span>{" "}
          đã được ghi nhận. TrọHub sẽ liên hệ với bạn trong thời gian sớm nhất để
          xác nhận.
        </p>

        {priceDisplay && (
          <div className="mt-4 rounded-md border border-[#98c379]/30 bg-[#98c379]/10 px-4 py-3 text-sm">
            <span className="text-neutral-600 dark:text-neutral-400">
              Giá thuê:{" "}
            </span>
            <span className="font-bold text-[#98c379]">
              {priceDisplay}/tháng
            </span>
          </div>
        )}

        <button
          type="button"
          onClick={onClose}
          className="mt-6 w-full cursor-pointer rounded-md bg-neutral-900 px-4 py-3 text-sm font-bold text-white shadow-md transition hover:bg-neutral-800 active:scale-[0.98] dark:border dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100 dark:hover:bg-neutral-700"
        >
          Đã hiểu
        </button>
      </div>
    </div>
  );
}
