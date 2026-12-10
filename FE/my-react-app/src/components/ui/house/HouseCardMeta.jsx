import React from "react";
import { CalendarDays, Wallet } from "lucide-react";

const formatMoney = (value) =>
  `${new Intl.NumberFormat("vi-VN").format(Math.round(Number(value) || 0))} đ`;

export default function HouseCardMeta({ createdAt, updatedAt, monthlyRevenue }) {
  return (
    <div className="mb-4 space-y-1 text-[11px] text-gray-600 dark:text-gray-400">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <Wallet className="h-3.5 w-3.5" />
        <span>
          Đã thu tháng này:{" "}
          <b className="text-[#98c379]">{formatMoney(monthlyRevenue)}</b>
          <span className="ml-1 text-gray-500 dark:text-neutral-500">
            (chỉ tính hóa đơn đã thanh toán)
          </span>
        </span>
      </div>
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <CalendarDays className="h-3.5 w-3.5" />
        <span>Tạo ngày {createdAt}</span>
        {updatedAt && (
          <>
            <span className="text-gray-600 dark:text-neutral-600">·</span>
            <span>Cập nhật {updatedAt}</span>
          </>
        )}
      </div>
    </div>
  );
}
