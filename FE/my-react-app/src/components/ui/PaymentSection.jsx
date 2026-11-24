import React from "react";
import { QrCode, Landmark, Wallet, Clock3, Info } from "lucide-react";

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
  paying = false,
}) {
  const isLandlord = role === "LANDLORD";
  const isPaid = status === "PAID";

  return (
    <div className="w-full space-y-6 rounded-md border border-neutral-200/80 bg-white p-6 shadow-xs sm:p-7 dark:border-neutral-800 dark:bg-neutral-900">
      
      <div className="flex flex-col gap-2 border-b border-neutral-100 pb-4 sm:flex-row sm:items-center sm:justify-between dark:border-neutral-800">
        <div>
          <h3 className="text-base font-bold text-neutral-950 sm:text-lg dark:text-white">
            {isLandlord ? "Thanh toán gói cước SaaS" : "Thanh toán tiền phòng"}
          </h3>
          <p className="text-xs text-neutral-600 dark:text-neutral-400">
            {isLandlord
              ? "Gia hạn gói dịch vụ TrọHub Pro bằng cách quét mã QR bên dưới."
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
          {isPaid ? "Đã thanh toán" : "Chưa thanh toán"}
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
              onClick={onPay}
              disabled={isPaid || paying}
              className="w-full cursor-pointer rounded-md bg-neutral-900 px-4 py-3 text-sm font-bold text-white shadow-md transition hover:bg-neutral-800 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 dark:border dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100 dark:hover:bg-neutral-700"
            >
              {paying ? "Đang xử lý..." : isPaid ? "Đã thanh toán" : "Thanh toán"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
