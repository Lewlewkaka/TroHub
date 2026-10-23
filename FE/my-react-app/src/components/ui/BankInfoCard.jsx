import React, { useState } from "react";
import { CreditCard, Copy, Check, QrCode } from "lucide-react";

/**
 * BankInfoCard: Khối hiển thị thông tin tài khoản ngân hàng nhận tiền / thanh toán
 */
export default function BankInfoCard({
  bankName = "MBBank (Ngân hàng Quân Đội)",
  bankAccount = "0912345678",
  bankOwner = "NGUYEN VAN TEST",
  taxCode = "",
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(bankAccount);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="rounded-2xl border border-neutral-200/80 bg-white p-6 shadow-xs dark:border-neutral-800 dark:bg-neutral-900">
      <div className="flex items-center gap-2 pb-4 mb-4 border-b border-neutral-100 dark:border-neutral-800">
        <CreditCard className="w-4 h-4 text-neutral-500" />
        <h3 className="text-base font-bold text-neutral-950 dark:text-white">
          Thông tin thanh toán ngân hàng
        </h3>
      </div>

      <div className="p-4 rounded-xl bg-gradient-to-br from-neutral-900 to-neutral-800 text-white dark:from-neutral-800 dark:to-neutral-900 space-y-3 shadow-sm">
        <div className="flex items-center justify-between text-xs text-neutral-400">
          <span>{bankName}</span>
          <QrCode className="w-4 h-4 text-neutral-300" />
        </div>

        <div>
          <span className="text-[10px] uppercase tracking-wider text-neutral-400 block">
            Số tài khoản
          </span>
          <div className="flex items-center justify-between mt-0.5">
            <span className="font-mono text-lg font-bold tracking-wider">
              {bankAccount}
            </span>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium text-neutral-200 transition cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-400">Đã chép</span>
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

        <div className="flex items-center justify-between pt-2 border-t border-white/10 text-xs">
          <div>
            <span className="text-[10px] text-neutral-400 block">Chủ tài khoản</span>
            <b className="font-semibold text-white uppercase">{bankOwner}</b>
          </div>
          {taxCode && (
            <div className="text-right">
              <span className="text-[10px] text-neutral-400 block">Mã số thuế</span>
              <span className="font-mono font-medium text-neutral-200">{taxCode}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
