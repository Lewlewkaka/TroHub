import React, { useEffect, useRef } from "react";
import { X } from "lucide-react";

export default function Modal({
  isOpen,
  onClose,
  title,
  description,
  children,
  footer,
  maxWidth = "max-w-2xl",
  className = "",
  bodyClassName = "space-y-4 text-sm text-gray-600 dark:text-gray-300",
  showCloseButton = true,
  closeOnBackdropClick = true,
  closeOnEsc = true,
}) {
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (closeOnEsc && e.key === "Escape") {
        onCloseRef.current?.();
      }
    };

    // 1. Tính độ rộng scrollbar để chống giật trang khi ẩn cuộn
    const scrollbarWidth =
      window.innerWidth - document.documentElement.clientWidth;
    const prevOverflow = document.body.style.overflow;
    const prevPaddingRight = document.body.style.paddingRight;

    document.body.style.overflow = "hidden";
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow || "unset";
      document.body.style.paddingRight = prevPaddingRight || "0px";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, closeOnEsc]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-200">
      {/* Backdrop mờ - Bấm ra ngoài để đóng */}
      <div
        className="fixed inset-0 bg-neutral-900/60 backdrop-blur-sm transition-opacity"
        onClick={
          closeOnBackdropClick ? () => onCloseRef.current?.() : undefined
        }
        aria-hidden="true"
      />

      {/* Hộp thoại Modal Main */}
      <div
        className={`relative w-full ${maxWidth} max-h-[90vh] flex flex-col rounded-3xl bg-white dark:bg-neutral-900 p-6 sm:p-8 shadow-2xl border border-gray-100 dark:border-gray-800 transition-all duration-300 z-10 ${className}`}
        onClick={(e) => e.stopPropagation()} // Chặn click bên trong lan ra backdrop
      >
        {/* Header Modal (Cố định ở trên) */}
        {(title || showCloseButton) && (
          <div className="flex shrink-0 items-start justify-between border-b border-gray-100 dark:border-gray-800 pb-4 mb-5">
            <div>
              {title && (
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                  {title}
                </h3>
              )}
              {description && (
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                  {description}
                </p>
              )}
            </div>
            {showCloseButton && (
              <button
                type="button"
                onClick={() => onCloseRef.current?.()}
                className="flex h-9 w-9 items-center justify-center rounded-xl text-gray-400 hover:bg-gray-100 hover:text-gray-700 dark:hover:bg-gray-800 dark:hover:text-gray-200 transition cursor-pointer"
                aria-label="Đóng"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
        )}

        {/* Nội dung Modal (Chỉ cuộn khu vực này nếu quá dài) */}
        <div
          className={`flex-1 overflow-y-auto pr-1 custom-scrollbar ${bodyClassName}`}
        >
          {children}
        </div>

        {/* Footer Modal (Cố định ở dưới) */}
        {footer && (
          <div className="mt-6 pt-4 shrink-0 border-t border-gray-100 dark:border-gray-800 flex items-center justify-end gap-3">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
