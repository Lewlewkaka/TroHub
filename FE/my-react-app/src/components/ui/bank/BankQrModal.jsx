import React from "react";
import { X } from "lucide-react";

export default function BankQrModal({
  open,
  onClose,
  qrImageUrl,
  bankName,
  bankAccount,
  bankOwner,
  copied,
  onCopy,
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
      <div className="relative w-full max-w-sm rounded-md bg-white p-6 shadow-2xl dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 animate-in fade-in zoom-in-95 duration-200">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-md text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center space-y-1 mb-4">
          <h3 className="text-base font-bold text-neutral-950 dark:text-white">
            Mã VietQR thanh toán
          </h3>
          <p className="text-xs text-neutral-600 dark:text-neutral-400">
            Quét mã qua mọi ứng dụng ngân hàng để chuyển khoản
          </p>
        </div>

        <div className="p-3 bg-neutral-50 dark:bg-neutral-800 rounded-md flex items-center justify-center border border-neutral-200 dark:border-neutral-700">
          <img
            src={qrImageUrl}
            alt="VietQR"
            className="w-56 h-auto rounded shadow-xs"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src =
                "https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=" +
                encodeURIComponent(`${bankName} - ${bankAccount} - ${bankOwner}`);
            }}
          />
        </div>

        <div className="mt-4 text-center space-y-1 text-xs">
          <p className="font-bold text-neutral-950 dark:text-white text-sm">
            {bankOwner}
          </p>
          <p className="font-mono text-neutral-600 dark:text-neutral-400">
            {bankName} • {bankAccount}
          </p>
        </div>

        <div className="mt-5 flex gap-2">
          <button
            type="button"
            onClick={onCopy}
            className="flex-1 py-2.5 rounded-md bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900 font-semibold text-xs hover:bg-neutral-800 dark:hover:bg-white transition cursor-pointer"
          >
            {copied ? "Đã chép số tài khoản" : "Sao chép số tài khoản"}
          </button>
        </div>
      </div>
    </div>
  );
}
