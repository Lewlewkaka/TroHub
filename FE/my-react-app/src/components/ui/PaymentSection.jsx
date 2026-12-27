import React, { useRef, useState } from "react";
import {
  QrCode,
  Landmark,
  Wallet,
  Clock3,
  Info,
  ImagePlus,
  X,
} from "lucide-react";

const fmtMoney = (val) =>
  typeof val === "number"
    ? val.toLocaleString("vi-VN", { style: "currency", currency: "VND" })
    : val || "—";

export default function PaymentSection({
  role = "TENANT",
  amount,
  period,
  status = "UNPAID",
  bankName = "Đang cập nhật",
  bankAccount = "Đang cập nhật",
  bankOwner = "Trọ Hub",
  qrUrl,
  onPay,
  canPay = true,
  paying = false,
}) {
  const isLandlord = role === "LANDLORD";
  const isPaid = status === "PAID";
  const isNoInvoice =
    status === "NO_INVOICE" || (!isLandlord && !isPaid && !canPay);

  const proofInputRef = useRef(null);
  const [proofFile, setProofFile] = useState(null);
  const [proofPreview, setProofPreview] = useState(null);

  const handleSelectProof = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      alert("Vui lòng chọn file ảnh minh chứng (JPG, PNG...).");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      alert("Ảnh minh chứng tối đa 5 MB. Vui lòng chọn ảnh nhỏ hơn.");
      return;
    }
    if (proofPreview) URL.revokeObjectURL(proofPreview);
    setProofFile(file);
    setProofPreview(URL.createObjectURL(file));
  };

  const clearProof = () => {
    if (proofPreview) URL.revokeObjectURL(proofPreview);
    setProofFile(null);
    setProofPreview(null);
    if (proofInputRef.current) proofInputRef.current.value = "";
  };

  const handlePay = () => {
    if (onPay) onPay(proofFile);
  };

  return (
    <div className="w-full space-y-6 rounded-md border border-neutral-200/80 bg-white p-6 shadow-xs sm:p-7 dark:border-neutral-800 dark:bg-neutral-900">
      
      <div className="flex flex-col gap-2 border-b border-neutral-100 pb-4 sm:flex-row sm:items-center sm:justify-between dark:border-neutral-800">
        <div>
          <h3 className="text-base font-bold text-neutral-950 sm:text-lg dark:text-white">
            {isLandlord ? "Thanh toán gói cước SaaS" : "Thanh toán tiền phòng"}
          </h3>
          <p className="text-xs text-neutral-600 dark:text-neutral-400">
            {isLandlord
              ? "Gia hạn gói dịch vụ TrọHub bằng cách quét mã QR bên dưới."
              : "Quét mã QR để thanh toán tiền phòng và các khoản phí phát sinh."}
          </p>
        </div>
        <span
          className={`inline-flex w-fit items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-bold ${
            isPaid
              ? "border-[#98c379]/30 bg-[#98c379]/10 text-[#98c379] dark:border-[#98c379]/25"
              : "border-[#e5c07b]/30 bg-[#e5c07b]/10 text-[#e5c07b] dark:border-[#e5c07b]/25"
          }`}
        >
          {isPaid
            ? "Đã thanh toán"
            : isNoInvoice
              ? "Chưa lập hoá đơn"
              : "Chưa thanh toán"}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-5">
        
        <div className="flex flex-col items-center justify-center rounded-md border border-neutral-200 bg-neutral-50/60 p-5 lg:col-span-2 dark:border-neutral-800 dark:bg-neutral-800/30">
          <div className="flex h-48 w-48 items-center justify-center overflow-hidden rounded-md border-2 border-dashed border-neutral-300 bg-white dark:border-neutral-600 dark:bg-neutral-900">
            {qrUrl ? (
              <img
                src={qrUrl}
                alt="Mã QR thanh toán"
                className="h-full w-full object-contain"
              />
            ) : (
              <div className="flex flex-col items-center gap-2 text-neutral-600 dark:text-neutral-500">
                <QrCode className="h-14 w-14" />
                <span className="text-[11px] font-semibold">
                  Mã QR thanh toán
                </span>
              </div>
            )}
          </div>
          <p className="mt-3 text-center text-[11px] text-neutral-600 dark:text-neutral-400">
            {qrUrl
              ? "Mở app ngân hàng và quét mã để thanh toán"
              : "Mã QR sẽ được cập nhật khi có thông tin thanh toán"}
          </p>
        </div>

        
        <div className="space-y-4 lg:col-span-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-md border border-neutral-100 bg-neutral-50 p-4 dark:border-neutral-800 dark:bg-neutral-800/50">
              <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase text-neutral-600 dark:text-neutral-500">
                <Wallet className="h-3.5 w-3.5" />
                Số tiền cần thanh toán
              </span>
              <b className="mt-1 block text-lg font-bold text-[#e06c75]">
                {fmtMoney(amount)}
              </b>
            </div>

            <div className="rounded-md border border-neutral-100 bg-neutral-50 p-4 dark:border-neutral-800 dark:bg-neutral-800/50">
              <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase text-neutral-600 dark:text-neutral-500">
                <Clock3 className="h-3.5 w-3.5" />
                {isLandlord ? "Chu kỳ gói cước" : "Kỳ thanh toán"}
              </span>
              <b className="mt-1 block text-base font-bold text-neutral-900 dark:text-white">
                {period || (isLandlord ? "Theo gói hiện tại" : "Chưa có hóa đơn")}
              </b>
            </div>
          </div>

          <div className="rounded-md border border-neutral-100 bg-neutral-50 p-4 dark:border-neutral-800 dark:bg-neutral-800/50">
            <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase text-neutral-600 dark:text-neutral-500">
              <Landmark className="h-3.5 w-3.5" />
              Thông tin nhận thanh toán
            </span>
            <div className="mt-2 space-y-1.5 text-xs sm:text-sm">
              <div className="flex items-center justify-between gap-3">
                <span className="text-neutral-600 dark:text-neutral-500">Ngân hàng</span>
                <b className="text-right text-neutral-800 dark:text-neutral-200">
                  {bankName}
                </b>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-neutral-600 dark:text-neutral-500">Số tài khoản</span>
                <b className="text-right font-mono text-neutral-800 dark:text-neutral-200">
                  {bankAccount}
                </b>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-neutral-600 dark:text-neutral-500">Chủ tài khoản</span>
                <b className="text-right text-neutral-800 dark:text-neutral-200">
                  {bankOwner}
                </b>
              </div>
            </div>
          </div>

          {!isPaid && !isNoInvoice && onPay && (
            <div className="rounded-md border border-neutral-100 bg-neutral-50 p-4 dark:border-neutral-800 dark:bg-neutral-800/50">
              <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase text-neutral-600 dark:text-neutral-500">
                <ImagePlus className="h-3.5 w-3.5" />
                Ảnh minh chứng chuyển khoản
              </span>

              <input
                ref={proofInputRef}
                type="file"
                accept="image/*"
                hidden
                onChange={handleSelectProof}
              />

              {proofPreview ? (
                <div className="relative mt-2 overflow-hidden rounded-md border border-neutral-200 bg-white dark:border-neutral-700 dark:bg-neutral-900">
                  <img
                    src={proofPreview}
                    alt="Minh chứng chuyển khoản"
                    className="max-h-48 w-full object-contain"
                  />
                  <button
                    type="button"
                    onClick={clearProof}
                    className="absolute right-2 top-2 cursor-pointer rounded-full bg-neutral-900/80 p-1 text-white transition hover:bg-neutral-900"
                    title="Bỏ ảnh"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                  <p className="truncate border-t border-neutral-100 px-3 py-2 text-[11px] text-neutral-600 dark:border-neutral-800 dark:text-neutral-400">
                    {proofFile?.name}
                  </p>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => proofInputRef.current?.click()}
                  className="mt-2 flex w-full cursor-pointer flex-col items-center justify-center gap-1.5 rounded-md border-2 border-dashed border-neutral-300 bg-white px-4 py-6 text-center transition hover:border-[#61afef] hover:bg-[#61afef]/5 dark:border-neutral-700 dark:bg-neutral-900 dark:hover:border-[#61afef]"
                >
                  <ImagePlus className="h-6 w-6 text-neutral-500 dark:text-neutral-400" />
                  <span className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                    Chọn ảnh biên lai / chuyển khoản
                  </span>
                  <span className="text-[11px] text-neutral-500 dark:text-neutral-500">
                    JPG, PNG — tối đa 5 MB
                  </span>
                </button>
              )}
            </div>
          )}

          <div className="flex items-start gap-2 rounded-md border border-[#61afef]/30 bg-[#61afef]/10 p-3 text-[11px] text-[#61afef]">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>
              Vui lòng giữ lại biên lai chuyển khoản. Hệ thống sẽ đối soát và
              cập nhật trạng thái thanh toán trong thời gian sớm nhất.
            </span>
          </div>

          {onPay && (
            <button
              type="button"
              onClick={handlePay}
              disabled={isPaid || paying || !canPay}
              className="w-full cursor-pointer rounded-md bg-neutral-900 px-4 py-3 text-sm font-bold text-white shadow-md transition hover:bg-neutral-800 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 dark:border dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100 dark:hover:bg-neutral-700"
            >
              {paying
                ? "Đang xử lý..."
                : isPaid
                  ? "Đã thanh toán"
                  : isNoInvoice
                    ? "Chưa có hoá đơn tháng này"
                    : proofFile
                      ? "Gửi minh chứng & thanh toán"
                      : "Thanh toán"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
