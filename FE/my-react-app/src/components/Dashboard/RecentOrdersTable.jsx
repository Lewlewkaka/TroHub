import React, { useState } from "react";
import { Eye, ArrowUpRight } from "lucide-react";
import Badge from "../ui/Badge";

const MOCK_ORDERS = [
  {
    id: "INV-2026-081",
    tenant: "Nguyễn Văn An",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=An",
    room: "P.101",
    house: "Ninh Kiều 1",
    type: "Tiền phòng T8",
    amount: 2500000,
    date: "26/08/2026",
    status: "paid",
    statusText: "Đã thanh toán",
    statusVariant: "success",
  },
  {
    id: "INV-2026-082",
    tenant: "Trần Thị Mai",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Mai",
    room: "P.201",
    house: "Ninh Kiều 1",
    type: "Tiền phòng + Điện nước",
    amount: 3250000,
    date: "25/08/2026",
    status: "paid",
    statusText: "Đã thanh toán",
    statusVariant: "success",
  },
  {
    id: "INV-2026-083",
    tenant: "Lê Hoàng Nam",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Nam",
    room: "P.102",
    house: "Nam Long",
    type: "Tiền cọc giữ chỗ",
    amount: 3200000,
    date: "24/08/2026",
    status: "pending",
    statusText: "Chờ thanh toán",
    statusVariant: "warning",
  },
  {
    id: "INV-2026-084",
    tenant: "Phạm Minh Tuấn",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Tuan",
    room: "P.301",
    house: "Ninh Kiều 2",
    type: "Tiền phòng T8",
    amount: 2900000,
    date: "20/08/2026",
    status: "overdue",
    statusText: "Quá hạn (3 ngày)",
    statusVariant: "danger",
  },
  {
    id: "INV-2026-085",
    tenant: "Đặng Thu Thảo",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Thao",
    room: "P.202",
    house: "Nam Long",
    type: "Tiền phòng T8",
    amount: 3500000,
    date: "19/08/2026",
    status: "paid",
    statusText: "Đã thanh toán",
    statusVariant: "success",
  },
];

export default function RecentOrdersTable({ orders = MOCK_ORDERS }) {
  const [filter, setFilter] = useState("all");

  const filteredOrders = orders.filter((order) => {
    if (filter === "all") return true;
    return order.status === filter;
  });

  return (
    <div className="rounded-2xl bg-white dark:bg-neutral-900 p-6 shadow-sm border border-gray-100 dark:border-neutral-800 hover:shadow-xl hover:shadow-gray-200/80 dark:hover:shadow-neutral-950/60 transition-all duration-300 ease-out flex flex-col justify-between h-full">
      {/* Header & Filter tabs */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center justify-between mb-5">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">Hóa đơn & Đơn gần đây</h2>
            <span className="rounded-md bg-blue-500/10 border border-blue-500/20 px-2 py-0.5 text-[10px] font-bold text-blue-600 dark:text-blue-400">
              Mới nhất
            </span>
          </div>
          <p className="text-xs text-gray-400 dark:text-gray-500">Danh sách các khoản thu và thanh toán phát sinh</p>
        </div>

        {/* Filter buttons */}
        <div className="flex items-center gap-1.5 p-1 bg-gray-50 dark:bg-neutral-800 rounded-xl border border-gray-100 dark:border-neutral-700 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setFilter("all")}
            className={`px-2.5 py-1 text-xs font-medium rounded-lg transition cursor-pointer ${
              filter === "all" ? "bg-white dark:bg-neutral-900 text-blue-600 dark:text-blue-400 shadow-sm font-semibold" : "text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"
            }`}
          >
            Tất cả
          </button>
          <button
            type="button"
            onClick={() => setFilter("paid")}
            className={`px-2.5 py-1 text-xs font-medium rounded-lg transition cursor-pointer ${
              filter === "paid" ? "bg-white dark:bg-neutral-900 text-emerald-600 dark:text-emerald-400 shadow-sm font-semibold" : "text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"
            }`}
          >
            Đã thu
          </button>
          <button
            type="button"
            onClick={() => setFilter("pending")}
            className={`px-2.5 py-1 text-xs font-medium rounded-lg transition cursor-pointer ${
              filter === "pending" ? "bg-white dark:bg-neutral-900 text-amber-600 dark:text-amber-400 shadow-sm font-semibold" : "text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"
            }`}
          >
            Chờ thu
          </button>
          <button
            type="button"
            onClick={() => setFilter("overdue")}
            className={`px-2.5 py-1 text-xs font-medium rounded-lg transition cursor-pointer ${
              filter === "overdue" ? "bg-white dark:bg-neutral-900 text-red-600 dark:text-red-400 shadow-sm font-semibold" : "text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"
            }`}
          >
            Quá hạn
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs text-gray-600 dark:text-gray-400">
          <thead>
            <tr className="border-b border-gray-100 dark:border-neutral-800 text-gray-400 dark:text-gray-500 font-semibold uppercase tracking-wider text-[11px]">
              <th className="pb-3 pr-4">Mã HĐ / Người thuê</th>
              <th className="pb-3 px-3">Phòng</th>
              <th className="pb-3 px-3">Khoản thu</th>
              <th className="pb-3 px-3">Số tiền</th>
              <th className="pb-3 px-3">Ngày lập</th>
              <th className="pb-3 px-3">Trạng thái</th>
              <th className="pb-3 pl-3 text-right">Chi tiết</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50 dark:divide-neutral-800">
            {filteredOrders.length > 0 ? (
              filteredOrders.map((order) => (
                <tr key={order.id} className="hover:bg-gray-50/70 dark:hover:bg-neutral-800/50 transition-colors group">
                  {/* Tenant */}
                  <td className="py-3.5 pr-4">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={order.avatar}
                        alt={order.tenant}
                        className="w-8 h-8 rounded-full bg-blue-50 dark:bg-neutral-800 border border-gray-100 dark:border-neutral-700"
                      />
                      <div>
                        <span className="font-semibold text-gray-900 dark:text-gray-100 block group-hover:text-neutral-600 dark:group-hover:text-neutral-200 transition">
                          {order.tenant}
                        </span>
                        <span className="text-[11px] text-gray-400 dark:text-gray-500 font-mono">{order.id}</span>
                      </div>
                    </div>
                  </td>

                  {/* Room */}
                  <td className="py-3.5 px-3">
                    <span className="font-semibold text-gray-800 dark:text-gray-200 bg-gray-100 dark:bg-neutral-800 px-2 py-0.5 rounded-md">
                      {order.room}
                    </span>
                    <span className="block text-[11px] text-gray-400 dark:text-gray-500 mt-0.5 truncate max-w-[100px]">
                      {order.house}
                    </span>
                  </td>

                  {/* Type */}
                  <td className="py-3.5 px-3">
                    <span className="text-gray-700 dark:text-gray-300 font-medium">{order.type}</span>
                  </td>

                  {/* Amount */}
                  <td className="py-3.5 px-3 font-bold text-gray-900 dark:text-white whitespace-nowrap">
                    {order.amount.toLocaleString("vi-VN")} đ
                  </td>

                  {/* Date */}
                  <td className="py-3.5 px-3 text-gray-500 dark:text-gray-400 whitespace-nowrap">
                    {order.date}
                  </td>

                  {/* Status */}
                  <td className="py-3.5 px-3">
                    <Badge variant={order.statusVariant} dot size="xs">
                      {order.statusText}
                    </Badge>
                  </td>

                  {/* Action */}
                  <td className="py-3.5 pl-3 text-right">
                    <button
                      type="button"
                      onClick={() => alert(`Xem chi tiết hóa đơn: ${order.id}`)}
                      className="flex h-8 w-8 items-center justify-center rounded-lg bg-neutral-500/10 text-neutral-600 transition hover:bg-neutral-500/20 dark:text-neutral-400 cursor-pointer"
                      title="Xem chi tiết"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={7} className="py-8 text-center text-gray-400 dark:text-gray-500">
                  Không tìm thấy hóa đơn nào phù hợp bộ lọc.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Footer link */}
      <div className="mt-4 pt-3 border-t border-gray-50 dark:border-neutral-800 flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
        <span>Hiển thị <b>{filteredOrders.length}</b> hóa đơn</span>
        <button
          type="button"
          onClick={() => alert("Xem toàn bộ danh sách hóa đơn")}
          className="inline-flex items-center gap-1 font-semibold text-neutral-600 dark:text-neutral-200 hover:text-neutral-700 dark:hover:text-neutral-100 transition cursor-pointer"
        >
          Xem tất cả <ArrowUpRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}