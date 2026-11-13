import React, { useState } from "react";
import { buildVietQrUrl } from "../util/bankQr";
import BankCardHeader from "./bank/BankCardHeader";
import BankAccountCard from "./bank/BankAccountCard";
import BankQrModal from "./bank/BankQrModal";

export default function BankInfoCard({
  bankName = "MBBank (Ngân hàng Quân Đội)",
  bankAccount = "0912345678",
  bankOwner = "LAM GIA HUY",
  taxCode = "8392104928",
}) {
  const [copied, setCopied] = useState(false);
  const [showQrModal, setShowQrModal] = useState(false);

  const handleCopy = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(bankAccount);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const qrImageUrl = buildVietQrUrl({ bankName, bankAccount, bankOwner });

  return (
    <>
      <div className="w-full rounded-md border border-neutral-200/80 bg-white p-6 sm:p-7 shadow-xs dark:border-neutral-800 dark:bg-neutral-900 transition-colors">
        <BankCardHeader onOpenQr={() => setShowQrModal(true)} />

        <BankAccountCard
          bankName={bankName}
          bankAccount={bankAccount}
          bankOwner={bankOwner}
          taxCode={taxCode}
          copied={copied}
          onCopy={handleCopy}
          onOpenQr={() => setShowQrModal(true)}
        />

        <div className="mt-4 flex items-center justify-between text-xs text-neutral-500 dark:text-neutral-400 px-1">
          <span>Tự động xuất mã QR trên hợp đồng & hóa đơn</span>
          <span className="inline-flex items-center gap-1 font-semibold text-emerald-600 dark:text-[#98c379]">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 dark:bg-[#98c379]" /> Sẵn sàng
          </span>
        </div>
      </div>

      <BankQrModal
        open={showQrModal}
        onClose={() => setShowQrModal(false)}
        qrImageUrl={qrImageUrl}
        bankName={bankName}
        bankAccount={bankAccount}
        bankOwner={bankOwner}
        copied={copied}
        onCopy={handleCopy}
      />
    </>
  );
}
