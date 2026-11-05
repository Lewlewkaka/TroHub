import React, { useEffect } from "react";
import { CheckCircle2, X } from "lucide-react";

/**
 * Modal thông báo đặt phòng thành công.
 */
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
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Dialog */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="booking-success-title"
        className="relative w-full max-w-md rounded-3xl border border-emerald-100 bg-white p-6 text-center shadow-2xl dark:border-emerald-900/50 dark:bg-neutral-900 sm:p-8"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng"
          className="absolute right-4 top-4 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-neutral-400 transition hover:bg-neutral-100 hover:text-neutral-600 dark:hover:bg-neutral-800 dark:hover:text-neutral-200"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400">
          <CheckCircle2 className="h-9 w-9" />
        </div>

        <h2
          id="booking-success-title"
          className="mt-4 text-xl font-bold text-neutral-900 dark:text-white"
        >
          Bạn đã đặt phòng thành công!
        </h2>

        <p className="mt-2 text-sm leading-relaxed text-neutral-500 dark:text-neutral-400">
          Yêu cầu đặt{" "}
          <span className="font-semibold text-neutral-800 dark:text-neutral-200">
            {roomName || "phòng này"}
          </span>{" "}
          đã được ghi nhận. TrọHub sẽ liên hệ với bạn trong thời gian sớm nhất để
          xác nhận.
        </p>

        {priceDisplay && (
          <div className="mt-4 rounded-xl border border-emerald-100 bg-emerald-50/60 px-4 py-3 text-sm dark:border-emerald-900/50 dark:bg-emerald-950/30">
            <span className="text-neutral-500 dark:text-neutral-400">
              Giá thuê:{" "}
            </span>
            <span className="font-bold text-emerald-700 dark:text-emerald-400">
              {priceDisplay}/tháng
            </span>
          </div>
        )}

        <button
          type="button"
          onClick={onClose}
          className="mt-6 w-full cursor-pointer rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white shadow-md shadow-emerald-600/20 transition hover:bg-emerald-700 active:scale-[0.98]"
        >
          Đã hiểu
        </button>
      </div>
    </div>
  );
}
