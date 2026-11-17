import React, { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

export default function DocumentViewer({
  isOpen,
  onClose,
  code,
  status,
  title,
  subtitle,
  actions,
  children,
}) {
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === "Escape") onCloseRef.current?.();
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow || "unset";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-[100] flex flex-col bg-neutral-900/70 backdrop-blur-sm">
      <div className="flex h-full w-full flex-col overflow-hidden bg-[#fcfbf7]">
        <div className="flex shrink-0 items-center justify-between gap-4 border-b border-neutral-200 bg-white px-4 py-3 sm:px-6 dark:border-neutral-800 dark:bg-neutral-900">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-[10px] font-sans uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
              {code && <span className="font-mono">{code}</span>}
              {code && status && <span>·</span>}
              {status && <span>{status}</span>}
            </div>
            {title && (
              <h2 className="truncate text-sm font-bold text-neutral-900 dark:text-neutral-50">
                {title}
              </h2>
            )}
            {subtitle && (
              <p className="truncate text-xs text-neutral-600 dark:text-neutral-400">
                {subtitle}
              </p>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {actions}
            <button
              type="button"
              onClick={() => onCloseRef.current?.()}
              className="flex h-9 w-9 items-center justify-center rounded text-neutral-600 dark:text-neutral-400 transition hover:bg-neutral-100 hover:text-neutral-700 dark:hover:bg-neutral-800 dark:hover:text-neutral-200 cursor-pointer"
              aria-label="Đóng"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar">{children}</div>
      </div>
    </div>,
    document.body,
  );
}
