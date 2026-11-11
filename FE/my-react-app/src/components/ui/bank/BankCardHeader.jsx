import React from "react";
import { CreditCard, QrCode } from "lucide-react";

export default function BankCardHeader({ onOpenQr }) {
  return (
    <div className="flex items-center justify-between pb-4 mb-5 border-b border-neutral-100 dark:border-neutral-800">
      <div className="flex items-center gap-2.5">
        <div className="p-2 rounded-md bg-neutral-100 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200">
          <CreditCard className="w-4 h-4" />
        </div>
        <div>
          <h3 className="text-base font-bold text-neutral-950 dark:text-white">
            Thông tin thanh toán ngân hàng
          </h3>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            Tài khoản nhận tiền phòng & thanh toán hóa đơn
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={onOpenQr}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md bg-neutral-100 hover:bg-neutral-200 text-neutral-800 dark:bg-neutral-800 dark:hover:bg-neutral-700 dark:text-neutral-200 transition cursor-pointer"
        title="Xem mã VietQR nhận tiền"
      >
        <QrCode className="w-3.5 h-3.5" />
        <span>Mã QR</span>
      </button>
    </div>
  );
}
