import React, { useState } from "react";
import { CreditCard, Copy, Check, QrCode, Wifi, X } from "lucide-react";

/**
 * BankInfoCard: Khối hiển thị thông tin tài khoản ngân hàng nhận tiền / thanh toán
 * Giao diện thẻ kim loại sang trọng, chuẩn responsive và hỗ trợ xem nhanh mã VietQR
 */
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

  // Trích xuất mã viết tắt ngân hàng (ví dụ: MB, VCB, TCB...) để tạo link VietQR
  const cleanBankCode = bankName.toLowerCase().includes("mbbank")
    ? "MB"
    : bankName.toLowerCase().includes("vietcombank")
    ? "VCB"
    : bankName.toLowerCase().includes("techcombank")
    ? "TCB"
    : "MB";

  const qrImageUrl = `https://img.vietqr.io/image/${cleanBankCode}-${bankAccount.replace(
    /\s+/g,
    "",
  )}-compact2.png?amount=0&addInfo=Tien%20phong%20TroHub&accountName=${encodeURIComponent(
    bankOwner,
  )}`;

  return (
    <>
      <div className="w-full rounded-2xl border border-neutral-200/80 bg-white p-6 sm:p-7 shadow-xs dark:border-neutral-800 dark:bg-neutral-900 transition-colors">
        <div className="flex items-center justify-between pb-4 mb-5 border-b border-neutral-100 dark:border-neutral-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-neutral-100 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200">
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
            onClick={() => setShowQrModal(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl bg-neutral-100 hover:bg-neutral-200 text-neutral-800 dark:bg-neutral-800 dark:hover:bg-neutral-700 dark:text-neutral-200 transition cursor-pointer"
            title="Xem mã VietQR nhận tiền"
          >
            <QrCode className="w-3.5 h-3.5" />
            <span>Mã QR</span>
          </button>
        </div>

        {/* THẺ NGÂN HÀNG THIẾT KẾ KIM LOẠI CAO CẤP */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-neutral-950 via-neutral-900 to-neutral-800 p-5 sm:p-6 text-white shadow-md border border-neutral-800">
          {/* Hiệu ứng hào quang nền */}
          <div className="absolute -top-12 -right-12 h-40 w-40 rounded-full bg-white/5 blur-2xl pointer-events-none" />
          <div className="absolute -bottom-12 -left-12 h-40 w-40 rounded-full bg-amber-400/10 blur-2xl pointer-events-none" />

          {/* Dòng 1: Tên ngân hàng & Chip EMV + Sóng contactless */}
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
                onClick={() => setShowQrModal(true)}
                className="p-1 rounded hover:bg-white/10 text-neutral-300 transition cursor-pointer"
                title="Mở mã QR"
              >
                <QrCode className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Dòng 2: Mô phỏng chip thẻ thông minh */}
          <div className="relative z-10 my-4 flex items-center gap-3">
            <div className="h-7 w-9 sm:h-8 sm:w-11 rounded-md bg-gradient-to-tr from-amber-200 via-amber-300 to-amber-100 border border-amber-300/60 shadow-inner flex items-center justify-center">
              <div className="w-full h-[1px] bg-amber-400/60" />
            </div>
            <span className="text-[10px] tracking-widest text-neutral-400 uppercase font-semibold">
              VietQR Standard
            </span>
          </div>

          {/* Dòng 3: Số tài khoản & Nút sao chép */}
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
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 active:scale-95 text-xs font-semibold text-neutral-100 backdrop-blur-sm transition border border-white/15 cursor-pointer shadow-xs"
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

          {/* Dòng 4: Chủ tài khoản & Mã số thuế */}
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

        {/* Ghi chú tính năng */}
        <div className="mt-4 flex items-center justify-between text-xs text-neutral-500 dark:text-neutral-400 px-1">
          <span>Tự động xuất mã QR trên hợp đồng & hóa đơn</span>
          <span className="inline-flex items-center gap-1 font-semibold text-emerald-600 dark:text-emerald-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Sẵn sàng
          </span>
        </div>
      </div>

      {/* POPUP XEM MÃ VIETQR NHẬN TIỀN */}
      {showQrModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="relative w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 animate-in fade-in zoom-in-95 duration-200">
            <button
              onClick={() => setShowQrModal(false)}
              className="absolute top-4 right-4 p-1.5 rounded-xl text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center space-y-1 mb-4">
              <h3 className="text-base font-bold text-neutral-950 dark:text-white">
                Mã VietQR thanh toán
              </h3>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                Quét mã qua mọi ứng dụng ngân hàng để chuyển khoản
              </p>
            </div>

            <div className="p-3 bg-neutral-50 dark:bg-neutral-800 rounded-xl flex items-center justify-center border border-neutral-200 dark:border-neutral-700">
              <img
                src={qrImageUrl}
                alt="VietQR"
                className="w-56 h-auto rounded-lg shadow-xs"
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
                onClick={handleCopy}
                className="flex-1 py-2.5 rounded-xl bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900 font-semibold text-xs hover:bg-neutral-800 dark:hover:bg-white transition cursor-pointer"
              >
                {copied ? "Đã chép số tài khoản" : "Sao chép số tài khoản"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
