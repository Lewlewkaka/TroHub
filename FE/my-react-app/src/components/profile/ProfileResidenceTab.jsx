import React from "react";
import { fmtDate, fmtMoney } from "./profileFormat";

export default function ProfileResidenceTab({ contract }) {
  return (
    <div className="w-full space-y-6 rounded-md border border-neutral-200/80 bg-white p-6 shadow-xs sm:p-7 dark:border-neutral-800 dark:bg-neutral-900">
      <div className="border-b border-neutral-100 pb-4 dark:border-neutral-800">
        <h3 className="text-base font-bold text-neutral-950 sm:text-lg dark:text-white">
          Hợp đồng & Phòng đang thuê
        </h3>
        <p className="text-xs text-neutral-600 sm:text-sm dark:text-neutral-400">
          {contract
            ? "Chi tiết hợp đồng thuê phòng hiện tại của bạn"
            : "Bạn chưa được gán vào hợp đồng thuê nào."}
        </p>
      </div>

      {contract ? (
        <div className="grid grid-cols-1 gap-4 text-xs sm:grid-cols-2 sm:gap-5 sm:text-sm lg:grid-cols-3">
          <div className="space-y-2 rounded-md border border-neutral-100 bg-neutral-50 p-4 sm:p-5 dark:border-neutral-800 dark:bg-neutral-800/50">
            <span className="block text-[11px] font-semibold uppercase text-neutral-600 dark:text-neutral-500">
              Phòng ở
            </span>
            <b className="block text-base font-bold text-neutral-900 sm:text-lg dark:text-white">
              {contract.room?.name || "—"}
            </b>
            <p className="text-xs text-neutral-600 dark:text-neutral-500">
              Loại phòng: {contract.room?.categoryName || "Tiêu chuẩn"}
            </p>
          </div>

          <div className="space-y-2 rounded-md border border-neutral-100 bg-neutral-50 p-4 sm:p-5 dark:border-neutral-800 dark:bg-neutral-800/50">
            <span className="block text-[11px] font-semibold uppercase text-neutral-600 dark:text-neutral-500">
              Thời hạn thuê
            </span>
            <b className="block text-base font-bold text-neutral-900 sm:text-lg dark:text-white">
              {fmtDate(contract.startDate)} — {fmtDate(contract.endDate)}
            </b>
            <p
              className={`text-xs font-semibold ${
                contract.isActive ? "text-[#98c379]" : "text-neutral-600 dark:text-neutral-500"
              }`}
            >
              {contract.isActive
                ? "Hợp đồng đang có hiệu lực"
                : "Hợp đồng đã kết thúc"}
            </p>
          </div>

          <div className="space-y-2 rounded-md border border-neutral-100 bg-neutral-50 p-4 sm:p-5 dark:border-neutral-800 dark:bg-neutral-800/50">
            <span className="block text-[11px] font-semibold uppercase text-neutral-600 dark:text-neutral-500">
              Giá thuê & Tiền cọc
            </span>
            <b className="block text-base font-bold text-neutral-900 sm:text-lg dark:text-white">
              {fmtMoney(contract.room?.price)} / tháng
            </b>
            <p className="text-xs text-neutral-600 dark:text-neutral-500">
              Tiền cọc: {fmtMoney(contract.deposit)}
            </p>
          </div>

          <div className="space-y-2 rounded-md border border-neutral-100 bg-neutral-50 p-4 sm:p-5 dark:border-neutral-800 dark:bg-neutral-800/50">
            <span className="block text-[11px] font-semibold uppercase text-neutral-600 dark:text-neutral-500">
              Chủ trọ quản lý
            </span>
            <b className="block text-base font-bold text-neutral-900 sm:text-lg dark:text-white">
              {contract.house?.landlord?.name || "—"}
            </b>
            <p className="text-xs text-neutral-600 dark:text-neutral-500">
              Hotline: {contract.house?.landlord?.phone || "Chưa có"}
            </p>
          </div>

          <div className="rounded-md border border-neutral-100 bg-neutral-50 p-4 sm:col-span-2 sm:p-5 lg:col-span-2 dark:border-neutral-800 dark:bg-neutral-800/50">
            <span className="mb-1 block text-[11px] font-semibold uppercase text-neutral-600 dark:text-neutral-500">
              Địa chỉ nhà trọ
            </span>
            <p className="text-sm text-neutral-800 sm:text-base dark:text-neutral-200">
              <b>{contract.house?.name}</b> — {contract.house?.address}
            </p>
          </div>
        </div>
      ) : (
        <div className="p-8 text-center text-xs text-neutral-600 dark:text-neutral-500 sm:text-sm">
          Bạn chưa có hợp đồng thuê phòng nào đang hoạt động.
        </div>
      )}
    </div>
  );
}
