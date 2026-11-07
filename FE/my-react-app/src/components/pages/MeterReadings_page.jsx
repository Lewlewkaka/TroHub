import React, { useState } from "react";
import {
  Zap,
  Droplets,
  Building2,
  Calendar,
  Save,
  FileCheck2,
  AlertTriangle,
  CheckCircle2,
  Filter,
  TrendingUp
} from "lucide-react";
import Tabs from "../ui/Tabs";
import Badge from "../ui/Badge";
import Modal from "../ui/Modal";
import SearchBar from "../ui/SearchBar";

const MOCK_READINGS = [
  { id: 1, house: "Ninh Kiều 1", room: "P.101", tenant: "Nguyễn Văn Mười", oldElec: 1240, newElec: 1315, oldWater: 85, newWater: 92, elecPrice: 3500, waterPrice: 25000, recorded: true },
  { id: 2, house: "Ninh Kiều 1", room: "P.102", tenant: "Nguyễn Kiều Anh", oldElec: 980, newElec: 1045, oldWater: 62, newWater: 68, elecPrice: 3500, waterPrice: 25000, recorded: true },
  { id: 3, house: "Ninh Kiều 1", room: "P.103", tenant: "Nguyễn Văn Anh Ba", oldElec: 1540, newElec: "", oldWater: 110, newWater: "", elecPrice: 3500, waterPrice: 25000, recorded: false },
  { id: 4, house: "Ninh Kiều 1", room: "P.201", tenant: "Lâm Văn Hùng", oldElec: 2100, newElec: 2190, oldWater: 145, newWater: 153, elecPrice: 3500, waterPrice: 25000, recorded: true },
  { id: 5, house: "Ninh Kiều 1", room: "P.202", tenant: "Phòng Trống", oldElec: 450, newElec: 450, oldWater: 30, newWater: 30, elecPrice: 3500, waterPrice: 25000, recorded: true },
  { id: 6, house: "Ninh Kiều 2", room: "P.101", tenant: "Phòng Trống", oldElec: 320, newElec: "", oldWater: 22, newWater: "", elecPrice: 3500, waterPrice: 25000, recorded: false },
  { id: 7, house: "Ninh Kiều 2", room: "P.102", tenant: "Trần Thị Mai", oldElec: 1670, newElec: 1750, oldWater: 95, newWater: 102, elecPrice: 3500, waterPrice: 25000, recorded: true },
  { id: 8, house: "Ninh Kiều 2", room: "P.201", tenant: "Lê Minh Trí", oldElec: 890, newElec: "", oldWater: 58, newWater: "", elecPrice: 3500, waterPrice: 25000, recorded: false },
  { id: 9, house: "Nam Long", room: "P.101", tenant: "Võ Hoàng Yến", oldElec: 1340, newElec: 1420, oldWater: 88, newWater: 96, elecPrice: 3500, waterPrice: 25000, recorded: true },
  { id: 10, house: "Nam Long", room: "P.201", tenant: "Lâm Gia Huy", oldElec: 1780, newElec: "", oldWater: 120, newWater: "", elecPrice: 3500, waterPrice: 25000, recorded: false },
];

export default function MeterReadingsPage({ initialType = "electricity" }) {
  const [meterType, setMeterType] = useState(initialType); // 'electricity' | 'water'
  const [records, setRecords] = useState(MOCK_READINGS);
  const [selectedHouse, setSelectedHouse] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [billingMonth, setBillingMonth] = useState("2026-08");

  // Modal Hoá đơn hàng loạt
  const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);
  const [invoiceCount, setInvoiceCount] = useState(0);

  const isElec = meterType === "electricity";
  const unitLabel = isElec ? "kWh" : "m³";
  const defaultPrice = isElec ? 3500 : 25000;

  // Cập nhật giá trị nhập cho từng hàng
  const handleInputChange = (id, value) => {
    const numVal = value === "" ? "" : Number(value);
    setRecords((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          if (isElec) {
            return {
              ...item,
              newElec: numVal,
              recorded: numVal !== "" && numVal >= item.oldElec,
            };
          } else {
            return {
              ...item,
              newWater: numVal,
              recorded: numVal !== "" && numVal >= item.oldWater,
            };
          }
        }
        return item;
      })
    );
  };

  const handleSaveAll = () => {
    alert("Đã lưu toàn bộ chỉ số điện nước của tháng " + billingMonth);
  };

  const handleCreateInvoices = () => {
    const recordedCount = records.filter((r) =>
      isElec ? r.newElec !== "" && r.newElec >= r.oldElec : r.newWater !== "" && r.newWater >= r.oldWater
    ).length;
    setInvoiceCount(recordedCount);
    setIsInvoiceModalOpen(true);
  };

  // Lọc dữ liệu
  const filteredRecords = records.filter((item) => {
    const matchesHouse = selectedHouse === "all" || item.house === selectedHouse;
    const matchesSearch =
      item.room.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.tenant.toLowerCase().includes(searchTerm.toLowerCase());

    const isDone = isElec
      ? item.newElec !== "" && item.newElec >= item.oldElec
      : item.newWater !== "" && item.newWater >= item.oldWater;

    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "recorded" && isDone) ||
      (statusFilter === "unrecorded" && !isDone);

    return matchesHouse && matchesSearch && matchesStatus;
  });

  // Tính tổng
  const totalRecorded = records.filter((r) =>
    isElec ? r.newElec !== "" && r.newElec >= r.oldElec : r.newWater !== "" && r.newWater >= r.oldWater
  ).length;

  const totalConsumption = records.reduce((acc, curr) => {
    const oldVal = isElec ? curr.oldElec : curr.oldWater;
    const newVal = isElec ? curr.newElec : curr.newWater;
    if (newVal !== "" && newVal >= oldVal) {
      return acc + (newVal - oldVal);
    }
    return acc;
  }, 0);

  const totalMoney = totalConsumption * defaultPrice;

  return (
    <div className="space-y-6">
      {/* 1. HEADER */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Ghi chỉ số {isElec ? "Điện (Electricity)" : "Nước (Water)"}
            </h1>
            <Badge variant={isElec ? "warning" : "info"} size="xs">
              Tháng {billingMonth}
            </Badge>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Chốt chỉ số định kỳ hàng tháng, hỗ trợ nhập nhanh và tự động tính tiền
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleSaveAll}
            className="inline-flex items-center gap-2 rounded-xl bg-white dark:bg-neutral-800 border border-gray-200 dark:border-neutral-700 px-4 py-2.5 text-sm font-semibold text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-neutral-700 transition cursor-pointer"
          >
            <Save className="w-4 h-4" />
            Lưu chỉ số
          </button>
          <button
            type="button"
            onClick={handleCreateInvoices}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-500/20 hover:opacity-90 transition cursor-pointer active:scale-95"
          >
            <FileCheck2 className="w-4 h-4" />
            Tạo hóa đơn hàng loạt
          </button>
        </div>
      </div>

      {/* 2. TABS CHỌN ĐIỆN / NƯỚC & THÁNG */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <Tabs
          tabs={[
            { id: "electricity", label: "Chỉ số Điện ⚡", icon: Zap },
            { id: "water", label: "Chỉ số Nước 💧", icon: Droplets },
          ]}
          activeTab={meterType}
          onChange={setMeterType}
        />

        <div className="flex items-center gap-2 bg-white dark:bg-neutral-900 border border-gray-100 dark:border-neutral-800 p-2 rounded-2xl shadow-sm self-start sm:self-auto">
          <Calendar className="w-4 h-4 text-gray-400 ml-2" />
          <span className="text-xs font-semibold text-gray-500">Kỳ thu:</span>
          <input
            type="month"
            value={billingMonth}
            onChange={(e) => setBillingMonth(e.target.value)}
            className="rounded-xl border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 px-2.5 py-1 text-xs text-gray-700 dark:text-gray-200 font-semibold outline-none focus:border-blue-500"
          />
        </div>
      </div>

      {/* 3. THỐNG KÊ NHANH */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-white dark:bg-neutral-900 border border-gray-100 dark:border-neutral-800 shadow-sm p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-xs text-gray-400 dark:text-gray-500 font-medium">Tiến độ ghi số</span>
              <h3 className="mt-1 text-lg font-bold text-gray-900 dark:text-white">
                {totalRecorded}/{records.length} phòng{" "}
                <span className="text-xs text-gray-400 font-normal">
                  ({Math.round((totalRecorded / records.length) * 100)}%)
                </span>
              </h3>
            </div>
            {isElec ? (
              <Zap className="h-6 w-6 shrink-0 text-neutral-400 dark:text-neutral-300" strokeWidth={1.6} />
            ) : (
              <Droplets className="h-6 w-6 shrink-0 text-neutral-400 dark:text-neutral-300" strokeWidth={1.6} />
            )}
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-neutral-900 border border-gray-100 dark:border-neutral-800 shadow-sm p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-xs text-gray-400 dark:text-gray-500 font-medium">
                Tổng tiêu thụ {isElec ? "Điện" : "Nước"}
              </span>
              <h3 className="mt-1 text-lg font-bold text-purple-600 dark:text-purple-400">
                {totalConsumption.toLocaleString("vi-VN")} {unitLabel}
              </h3>
            </div>
            <TrendingUp className="h-6 w-6 shrink-0 text-neutral-400 dark:text-neutral-300" strokeWidth={1.6} />
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-neutral-900 border border-gray-100 dark:border-neutral-800 shadow-sm p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-xs text-gray-400 dark:text-gray-500 font-medium">
                Tổng tiền {isElec ? "Điện" : "Nước"} tạm tính
              </span>
              <h3 className="mt-1 text-lg font-bold text-emerald-600 dark:text-emerald-400">
                {totalMoney.toLocaleString("vi-VN")} đ
              </h3>
            </div>
            <CheckCircle2 className="h-6 w-6 shrink-0 text-neutral-400 dark:text-neutral-300" strokeWidth={1.6} />
          </div>
        </div>
      </div>

      {/* 4. THANH LỌC & TÌM KIẾM */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center justify-between rounded-2xl bg-white dark:bg-neutral-900 p-4 border border-gray-100 dark:border-neutral-800 shadow-sm">
        <SearchBar
          placeholder="Tìm theo số phòng hoặc tên khách thuê..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />

        <div className="flex items-center gap-2">
          <Building2 className="w-4 h-4 text-gray-400" />
          <select
            value={selectedHouse}
            onChange={(e) => setSelectedHouse(e.target.value)}
            className="rounded-xl border border-gray-200 dark:border-neutral-700 bg-gray-50/50 dark:bg-neutral-800 px-3 py-2 text-sm text-gray-700 dark:text-gray-200 outline-none focus:border-blue-500 focus:bg-white dark:focus:bg-neutral-900 transition cursor-pointer"
          >
            <option value="all">Tất cả nhà trọ</option>
            <option value="Ninh Kiều 1">Ninh Kiều 1</option>
            <option value="Ninh Kiều 2">Ninh Kiều 2</option>
            <option value="Nam Long">Nam Long</option>
          </select>

          <Filter className="w-4 h-4 text-gray-400 ml-2" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-gray-200 dark:border-neutral-700 bg-gray-50/50 dark:bg-neutral-800 px-3 py-2 text-sm text-gray-700 dark:text-gray-200 outline-none focus:border-blue-500 focus:bg-white dark:focus:bg-neutral-900 transition cursor-pointer"
          >
            <option value="all">Tất cả trạng thái</option>
            <option value="recorded">Đã ghi</option>
            <option value="unrecorded">Chưa ghi</option>
          </select>
        </div>
      </div>

      {/* 5. BULK INPUT TABLE */}
      <div className="rounded-2xl bg-white dark:bg-neutral-900 border border-gray-100 dark:border-neutral-800 shadow-sm overflow-x-auto">
        <table className="w-full text-left text-xs text-gray-600 dark:text-gray-400">
          <thead>
            <tr className="border-b border-gray-100 dark:border-neutral-800 text-gray-400 dark:text-gray-500 font-semibold uppercase tracking-wider text-[11px]">
              <th className="py-3.5 px-4">Mã phòng</th>
              <th className="py-3.5 px-3">Người thuê</th>
              <th className="py-3.5 px-3">Chỉ số cũ ({unitLabel})</th>
              <th className="py-3.5 px-3 min-w-[140px]">Chỉ số mới ({unitLabel})</th>
              <th className="py-3.5 px-3">Tiêu thụ</th>
              <th className="py-3.5 px-3">Đơn giá</th>
              <th className="py-3.5 px-3">Thành tiền</th>
              <th className="py-3.5 pr-4 text-right">Trạng thái</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
            {filteredRecords.map((item) => {
              const oldVal = isElec ? item.oldElec : item.oldWater;
              const newVal = isElec ? item.newElec : item.newWater;
              const price = isElec ? item.elecPrice : item.waterPrice;

              const isInvalid = newVal !== "" && Number(newVal) < oldVal;
              const consumption = newVal !== "" && !isInvalid ? Number(newVal) - oldVal : 0;
              const amount = consumption * price;
              const isRecorded = newVal !== "" && !isInvalid;

              return (
                <tr
                  key={item.id}
                  className={`transition ${
                    isInvalid
                      ? "bg-red-50/60 dark:bg-red-950/30"
                      : "hover:bg-gray-50/70 dark:hover:bg-neutral-800/50"
                  }`}
                >
                  {/* Mã phòng */}
                  <td className="py-3 px-4">
                    <span className="font-bold text-gray-900 dark:text-white bg-gray-100 dark:bg-neutral-800 px-2 py-1 rounded-md">
                      {item.room}
                    </span>
                    <span className="block text-[10px] text-gray-400 mt-0.5">{item.house || "Ninh Kiều"}</span>
                  </td>

                  {/* Người thuê */}
                  <td className="py-3 px-3 font-medium text-gray-800 dark:text-gray-200">
                    {item.tenant}
                  </td>

                  {/* Chỉ số cũ (Readonly) */}
                  <td className="py-3 px-3 font-semibold text-gray-700 dark:text-gray-300">
                    {oldVal}
                  </td>

                  {/* Chỉ số mới (Input có thể gõ nhanh tab) */}
                  <td className="py-3 px-3">
                    <div className="relative">
                      <input
                        type="number"
                        placeholder="Nhập số mới..."
                        value={newVal}
                        onChange={(e) => handleInputChange(item.id, e.target.value)}
                        className={`w-full rounded-xl px-3 py-1.5 text-xs font-bold outline-none transition ${
                          isInvalid
                            ? "border-2 border-red-500 bg-red-50 text-red-700 dark:bg-red-900/40 dark:text-red-300"
                            : isRecorded
                            ? "border border-emerald-300 dark:border-emerald-700 bg-emerald-50/40 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 focus:border-blue-500"
                            : "border border-gray-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-gray-900 dark:text-white focus:border-blue-500"
                        }`}
                      />
                      {isInvalid && (
                        <span className="absolute -bottom-4 left-0 text-[10px] font-semibold text-red-600 flex items-center gap-0.5 whitespace-nowrap">
                          <AlertTriangle className="w-2.5 h-2.5" /> Số mới &lt; số cũ!
                        </span>
                      )}
                    </div>
                  </td>

                  {/* Tiêu thụ */}
                  <td className="py-3 px-3">
                    <span
                      className={`font-bold ${
                        isRecorded
                          ? "text-blue-600 dark:text-blue-400"
                          : "text-gray-400"
                      }`}
                    >
                      {isRecorded ? `${consumption} ${unitLabel}` : "-"}
                    </span>
                  </td>

                  {/* Đơn giá */}
                  <td className="py-3 px-3 text-gray-500 dark:text-gray-400">
                    {price.toLocaleString("vi-VN")} đ
                  </td>

                  {/* Thành tiền */}
                  <td className="py-3 px-3 font-bold text-gray-900 dark:text-white">
                    {isRecorded ? `${amount.toLocaleString("vi-VN")} đ` : "-"}
                  </td>

                  {/* Trạng thái */}
                  <td className="py-3 pr-4 text-right">
                    {isRecorded ? (
                      <Badge variant="success" dot size="xs">
                        Đã ghi
                      </Badge>
                    ) : (
                      <Badge variant="neutral" size="xs">
                        Chưa ghi
                      </Badge>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* 6. MODAL TẠO HÓA ĐƠN HÀNG LOẠT */}
      <Modal
        isOpen={isInvoiceModalOpen}
        onClose={() => setIsInvoiceModalOpen(false)}
        title="Tạo Hóa đơn Điện Nước Hàng Loạt"
        maxWidth="max-w-lg"
        footer={
          <>
            <button
              type="button"
              onClick={() => setIsInvoiceModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-neutral-800 rounded-xl transition cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="button"
              onClick={() => {
                alert(`Đã tạo thành công hóa đơn cho ${invoiceCount} phòng!`);
                setIsInvoiceModalOpen(false);
              }}
              className="px-5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-md shadow-blue-500/20 transition cursor-pointer"
            >
              Xác nhận tạo ngay
            </button>
          </>
        }
      >
        <div className="space-y-3">
          <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
            Hệ thống sẽ tự động tổng hợp chỉ số điện nước vừa ghi trong tháng{" "}
            <b>{billingMonth}</b> và tạo hóa đơn thanh toán cho <b>{invoiceCount} phòng</b> đã hoàn
            tất ghi số.
          </p>

          <div className="p-3.5 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-800 text-xs text-blue-800 dark:text-blue-300 space-y-1">
            <div className="flex justify-between">
              <span>Số phòng đủ điều kiện tạo:</span>
              <b className="text-sm">{invoiceCount} phòng</b>
            </div>
            <div className="flex justify-between">
              <span>Kỳ tính hóa đơn:</span>
              <b>Tháng {billingMonth}</b>
            </div>
            <div className="flex justify-between">
              <span>Đơn giá áp dụng:</span>
              <b>{defaultPrice.toLocaleString("vi-VN")} đ/{unitLabel}</b>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}