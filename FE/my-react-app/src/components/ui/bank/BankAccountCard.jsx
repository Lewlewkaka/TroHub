import React from "react";
import { Copy, Check, QrCode, Wifi } from "lucide-react";

export default function BankAccountCard({
  bankName,
  bankAccount,
  bankOwner,
  taxCode,
  copied,
  onCopy,
  onOpenQr,
}) {
  return (
    <div className="relative overflow-hidden rounded-md bg-gradient-to-br from-neutral-950 via-neutral-900 to-neutral-800 p-5 sm:p-6 text-white shadow-md border border-neutral-800">
      <div className="absolute -top-12 -right-12 h-40 w-40 rounded-full bg-white/5 blur-2xl pointer-events-none" />
      <div className="absolute -bottom-12 -left-12 h-40 w-40 rounded-full bg-[#e5c07b]/10 blur-2xl pointer-events-none" />

      <div className="relative z-10 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xs sm:text-sm font-bold tracking-wide text-neutral-200">
            {bankName}
          </span>
        </div>

        <div className="flex items-center gap-2 text-neutral-400">
          <Wifi className="w-4 h-4 rotate-90" />
          <button
            type="button"
            onClick={onOpenQr}
            className="p-1 rounded hover:bg-white/10 text-neutral-300 transition cursor-pointer"
            title="Mở mã QR"
          >
            <QrCode className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="relative z-10 my-4 flex items-center gap-3">
        <div className="h-7 w-9 sm:h-8 sm:w-11 rounded-md bg-gradient-to-tr from-[#e5c07b]/20 via-[#e5c07b]/20 to-[#e5c07b]/20 border border-[#e5c07b]/60 shadow-inner flex items-center justify-center">
          <div className="w-full h-[1px] bg-[#e5c07b]/60" />
        </div>
        <span className="text-[10px] tracking-widest text-neutral-400 uppercase font-semibold">
          VietQR Standard
        </span>
      </div>

      <div className="relative z-10 space-y-1">
        <span className="text-[10px] uppercase tracking-wider text-neutral-400 block font-medium">
          Số tài khoản
        </span>
        <div className="flex items-center justify-between gap-3">
          <span className="font-mono text-xl sm:text-2xl font-black tracking-widest text-white drop-shadow-sm">
            {bankAccount}
          </span>

          <button
            type="button"
            onClick={onCopy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white/10 hover:bg-white/20 active:scale-95 text-xs font-semibold text-neutral-100 backdrop-blur-sm transition border border-white/15 cursor-pointer shadow-xs"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#98c379]" />
                <span className="text-[#98c379]">Đã chép</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Sao chép</span>
              </>
            )}
          </button>
        </div>
      </div>

      <div className="relative z-10 mt-5 pt-3.5 border-t border-white/10 flex items-end justify-between gap-4 text-xs">
        <div>
          <span className="text-[10px] uppercase tracking-wider text-neutral-400 block font-medium">
            Chủ tài khoản
          </span>
          <span className="font-bold text-white tracking-wider text-sm uppercase drop-shadow-xs">
            {bankOwner}
          </span>
        </div>

        {taxCode && (
          <div className="text-right">
            <span className="text-[10px] uppercase tracking-wider text-neutral-400 block font-medium">
              Mã số thuế
            </span>
            <span className="font-mono font-semibold text-neutral-200">
              {taxCode}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
