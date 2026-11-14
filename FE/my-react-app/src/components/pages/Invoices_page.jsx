import React, { useState } from "react";
import {
  FileSpreadsheet,
  Filter,
  Calendar,
  Eye,
  QrCode,
  Printer,
  CheckCircle2,
  AlertCircle,
  Clock,
  ArrowUpRight,
  Download,
  Copy,
  CreditCard,
  Building2
} from "lucide-react";
import Modal from "../ui/Modal";
import Badge from "../ui/Badge";
import SearchBar from "../ui/SearchBar";
import AddButton from "../ui/Add_button";

const MOCK_INVOICES = [
  {
    id: "INV-2026-081",
    room: "P.101",
    house: "Ninh Kiều 1",
    tenant: "Nguyễn Văn Mười",
    phone: "0912 345 678",
    month: "2026-08",
    roomRent: 2500000,
    elecUnits: 75,
    elecPrice: 3500,
    elecTotal: 262500,
    waterUnits: 7,
    waterPrice: 25000,
    waterTotal: 175000,
    servicesTotal: 130000,
    servicesDetail: [
      { name: "Wifi cáp quang", amount: 100000 },
      { name: "Tiền rác vệ sinh", amount: 30000 },
    ],
    totalAmount: 3067500,
    paidAmount: 3067500,
    status: "paid",
    statusText: "Đã thanh toán",
    statusVariant: "success",
    paidDate: "2026-08-26",
  },
  {
    id: "INV-2026-082",
    room: "P.102",
    house: "Ninh Kiều 1",
    tenant: "Nguyễn Kiều Anh",
    phone: "0987 654 321",
    month: "2026-08",
    roomRent: 2500000,
    elecUnits: 65,
    elecPrice: 3500,
    elecTotal: 227500,
    waterUnits: 6,
    waterPrice: 25000,
    waterTotal: 150000,
    servicesTotal: 230000,
    servicesDetail: [
      { name: "Wifi cáp quang", amount: 100000 },
      { name: "Tiền rác vệ sinh", amount: 30000 },
      { name: "Gửi xe máy (1 chiếc)", amount: 100000 },
    ],
    totalAmount: 3107500,
    paidAmount: 0,
    status: "pending",
    statusText: "Chờ thanh toán",
    statusVariant: "warning",
    paidDate: null,
  },
  {
    id: "INV-2026-083",
    room: "P.201",
    house: "Ninh Kiều 1",
    tenant: "Lâm Văn Hùng",
    phone: "0977 889 900",
    month: "2026-08",
    roomRent: 2800000,
    elecUnits: 90,
    elecPrice: 3500,
    elecTotal: 315000,
    waterUnits: 8,
    waterPrice: 25000,
    waterTotal: 200000,
    servicesTotal: 230000,
    servicesDetail: [
      { name: "Wifi cáp quang", amount: 100000 },
      { name: "Tiền rác vệ sinh", amount: 30000 },
      { name: "Gửi xe máy (1 chiếc)", amount: 100000 },
    ],
    totalAmount: 3545000,
    paidAmount: 3545000,
    status: "paid",
    statusText: "Đã thanh toán",
    statusVariant: "success",
    paidDate: "2026-08-25",
  },
  {
    id: "INV-2026-084",
    room: "P.301",
    house: "Ninh Kiều 2",
    tenant: "Phạm Thu Hằng",
    phone: "0966 554 433",
    month: "2026-08",
    roomRent: 2900000,
    elecUnits: 80,
    elecPrice: 3500,
    elecTotal: 280000,
    waterUnits: 7,
    waterPrice: 25000,
    waterTotal: 175000,
    servicesTotal: 130000,
    servicesDetail: [
      { name: "Wifi cáp quang", amount: 100000 },
      { name: "Tiền rác vệ sinh", amount: 30000 },
    ],
    totalAmount: 3485000,
    paidAmount: 0,
    status: "overdue",
    statusText: "Quá hạn (4 ngày)",
    statusVariant: "danger",
    paidDate: null,
  },
  {
    id: "INV-2026-085",
    room: "P.101",
    house: "Nam Long",
    tenant: "Võ Hoàng Yến",
    phone: "0911 223 344",
    month: "2026-08",
    roomRent: 3200000,
    elecUnits: 80,
    elecPrice: 3500,
    elecTotal: 280000,
    waterUnits: 8,
    waterPrice: 25000,
    waterTotal: 200000,
    servicesTotal: 230000,
    servicesDetail: [
      { name: "Wifi cáp quang", amount: 100000 },
      { name: "Tiền rác vệ sinh", amount: 30000 },
      { name: "Gửi xe máy (1 chiếc)", amount: 100000 },
    ],
    totalAmount: 3910000,
    paidAmount: 3910000,
    status: "paid",
    statusText: "Đã thanh toán",
    statusVariant: "success",
    paidDate: "2026-08-20",
  },
];

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState(MOCK_INVOICES);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedMonth, setSelectedMonth] = useState("2026-08");

  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);

  const bankConfig = {
    bankId: "MB",
    bankName: "MBBank (Quân Đội)",
    accountNo: "090123456789",
    accountName: "NGUYEN VAN QUAN LY",
  };

  const handleOpenDetail = (inv) => {
    setSelectedInvoice(inv);
    setIsDetailModalOpen(true);
  };

  const handleOpenQr = (inv) => {
    setSelectedInvoice(inv);
    setIsQrModalOpen(true);
  };

  const handleMarkPaid = (id) => {
    setInvoices((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              status: "paid",
              statusText: "Đã thanh toán",
              statusVariant: "success",
              paidAmount: item.totalAmount,
              paidDate: new Date().toISOString().slice(0, 10),
            }
          : item
      )
    );
    if (selectedInvoice && selectedInvoice.id === id) {
      setSelectedInvoice((prev) => ({
        ...prev,
        status: "paid",
        statusText: "Đã thanh toán",
        statusVariant: "success",
      }));
    }
  };

  const filteredInvoices = invoices.filter((inv) => {
    const matchesSearch =
      inv.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      inv.tenant.toLowerCase().includes(searchTerm.toLowerCase()) ||
      inv.room.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === "all" || inv.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalExpected = invoices.reduce((acc, curr) => acc + curr.totalAmount, 0);
  const totalCollected = invoices.reduce((acc, curr) => acc + curr.paidAmount, 0);
  const totalRemaining = totalExpected - totalCollected;

  return (
    <div className="space-y-6">
      
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Quản lý Hóa đơn & Thu tiền</h1>
            <Badge variant="info" size="xs">
              Tháng {selectedMonth}
            </Badge>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Theo dõi tình hình thu tiền phòng, điện nước và tự động tạo mã VietQR thanh toán
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <input
            type="month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="rounded-md border border-gray-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 px-3 py-2 text-xs font-semibold text-gray-700 dark:text-gray-200 outline-none shadow-sm"
          />
          <AddButton onClick={() => alert("Mở form tạo hóa đơn thủ công")}>
            Lập hóa đơn mới
          </AddButton>
        </div>
      </div>

      
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-md bg-white dark:bg-neutral-900 border border-gray-100 dark:border-neutral-800 shadow-sm p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-xs text-gray-400 dark:text-gray-500 font-medium">Tổng thu dự kiến</span>
              <h3 className="mt-1 text-lg font-bold text-gray-900 dark:text-white">
                {totalExpected.toLocaleString("vi-VN")} đ
              </h3>
            </div>
            <CreditCard className="h-6 w-6 shrink-0 text-neutral-400 dark:text-neutral-300" strokeWidth={1.6} />
          </div>
        </div>

        <div className="rounded-md bg-white dark:bg-neutral-900 border border-gray-100 dark:border-neutral-800 shadow-sm p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-xs text-gray-400 dark:text-gray-500 font-medium">Đã thu thực tế</span>
              <h3 className="mt-1 text-lg font-bold text-[#98c379]">
                {totalCollected.toLocaleString("vi-VN")} đ
              </h3>
            </div>
            <CheckCircle2 className="h-6 w-6 shrink-0 text-neutral-400 dark:text-neutral-300" strokeWidth={1.6} />
          </div>
        </div>

        <div className="rounded-md bg-white dark:bg-neutral-900 border border-gray-100 dark:border-neutral-800 shadow-sm p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-xs text-gray-400 dark:text-gray-500 font-medium">Còn phải thu</span>
              <h3 className="mt-1 text-lg font-bold text-[#e5c07b]">
                {totalRemaining.toLocaleString("vi-VN")} đ
              </h3>
            </div>
            <Clock className="h-6 w-6 shrink-0 text-neutral-400 dark:text-neutral-300" strokeWidth={1.6} />
          </div>
        </div>
      </div>

      
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center justify-between rounded-md bg-white dark:bg-neutral-900 p-4 border border-gray-100 dark:border-neutral-800 shadow-sm">
        <SearchBar
          placeholder="Tìm theo mã HĐ, tên khách thuê, số phòng..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />

        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-gray-400" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-md border border-gray-200 dark:border-neutral-700 bg-gray-50/50 dark:bg-neutral-800 px-3 py-2 text-sm text-gray-700 dark:text-gray-200 outline-none focus:border-[#61afef] focus:bg-white dark:focus:bg-neutral-900 transition cursor-pointer"
          >
            <option value="all">Tất cả trạng thái</option>
            <option value="paid">Đã thanh toán</option>
            <option value="pending">Chờ thanh toán</option>
            <option value="overdue">Quá hạn</option>
          </select>
        </div>
      </div>

      
      <div className="rounded-md bg-white dark:bg-neutral-900 border border-gray-100 dark:border-neutral-800 shadow-sm overflow-x-auto">
        <table className="w-full text-left text-xs text-gray-600 dark:text-gray-400">
          <thead>
            <tr className="border-b border-gray-100 dark:border-neutral-800 text-gray-400 dark:text-gray-500 font-semibold uppercase tracking-wider text-[11px]">
              <th className="py-3.5 px-4">Mã Hóa đơn</th>
              <th className="py-3.5 px-3">Phòng</th>
              <th className="py-3.5 px-3">Khách thuê</th>
              <th className="py-3.5 px-3">Tiền phòng</th>
              <th className="py-3.5 px-3">Điện & Nước</th>
              <th className="py-3.5 px-3">Tổng tiền</th>
              <th className="py-3.5 px-3">Trạng thái</th>
              <th className="py-3.5 pr-4 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
            {filteredInvoices.map((item) => (
              <tr key={item.id} className="hover:bg-gray-50/70 dark:hover:bg-neutral-800/50 transition">
                <td className="py-3.5 px-4 font-mono font-bold text-gray-900 dark:text-white">
                  {item.id}
                </td>

                <td className="py-3.5 px-3">
                  <span className="font-semibold text-gray-800 dark:text-gray-200 bg-gray-100 dark:bg-neutral-800 px-2 py-0.5 rounded">
                    {item.room}
                  </span>
                  <span className="block text-[10px] text-gray-400 mt-0.5">{item.house}</span>
                </td>

                <td className="py-3.5 px-3 font-medium text-gray-800 dark:text-gray-200">
                  {item.tenant}
                </td>

                <td className="py-3.5 px-3 text-gray-700 dark:text-gray-300">
                  {item.roomRent.toLocaleString("vi-VN")} đ
                </td>

                <td className="py-3.5 px-3 text-gray-700 dark:text-gray-300">
                  {(item.elecTotal + item.waterTotal).toLocaleString("vi-VN")} đ
                </td>

                <td className="py-3.5 px-3 font-bold text-[#61afef] text-sm">
                  {item.totalAmount.toLocaleString("vi-VN")} đ
                </td>

                <td className="py-3.5 px-3">
                  <Badge variant={item.statusVariant} dot size="xs">
                    {item.statusText}
                  </Badge>
                </td>

                <td className="py-3.5 pr-4 text-right">
                  <div className="flex items-center justify-end gap-1.5">
                    
                    <button
                      type="button"
                      onClick={() => handleOpenDetail(item)}
                      className="p-1.5 text-gray-500 hover:scale-110 hover:bg-gray-100 dark:hover:bg-neutral-800 rounded-md transition"
                      title="Xem bảng kê chi tiết"
                    >
                      <Eye className="w-4 h-4" />
                    </button>

                    
                    <button
                      type="button"
                      onClick={() => handleOpenQr(item)}
                      className="p-1.5 text-[#61afef] hover:scale-110 hover:bg-[#61afef]/20 dark:hover:bg-[#61afef]/10 rounded-md transition"
                      title="Mã VietQR chuyển khoản"
                    >
                      <QrCode className="w-4 h-4" />
                    </button>

                    
                    {item.status !== "paid" && (
                      <button
                        type="button"
                        onClick={() => handleMarkPaid(item.id)}
                        className="px-2.5 py-1 text-[11px] font-semibold text-[#98c379] bg-[#98c379]/10 hover:bg-[#98c379]/20 rounded-md transition cursor-pointer"
                      >
                        Thu tiền
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      
      <Modal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        title={`Chi tiết Hóa đơn: ${selectedInvoice?.id}`}
        maxWidth="max-w-xl"
        footer={
          <div className="flex items-center justify-between w-full">
            <button
              type="button"
              onClick={() => handleOpenQr(selectedInvoice)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#61afef] bg-[#61afef]/10 hover:bg-[#61afef]/20 rounded-md transition cursor-pointer"
            >
              <QrCode className="w-4 h-4" />
              Mở VietQR
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-gray-700 dark:text-gray-200 bg-gray-100 dark:bg-neutral-800 hover:bg-gray-200 rounded-md transition cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                In hóa đơn
              </button>
              {selectedInvoice?.status !== "paid" && (
                <button
                  type="button"
                  onClick={() => {
                    handleMarkPaid(selectedInvoice.id);
                    setIsDetailModalOpen(false);
                  }}
                  className="px-4 py-2 text-xs font-semibold text-neutral-950 bg-[#98c379] hover:bg-[#98c379]/85 rounded-md shadow-md transition cursor-pointer"
                >
                  Xác nhận Đã thu tiền
                </button>
              )}
            </div>
          </div>
        }
      >
        {selectedInvoice && (
          <div className="space-y-4">
            
            <div className="grid grid-cols-2 gap-3 p-3.5 rounded-md bg-gray-50 dark:bg-neutral-800/60 text-xs">
              <div>
                <span className="text-gray-400 block">Phòng:</span>
                <b className="text-gray-900 dark:text-white text-sm">{selectedInvoice.room} ({selectedInvoice.house})</b>
              </div>
              <div>
                <span className="text-gray-400 block">Khách thuê:</span>
                <b className="text-gray-900 dark:text-white text-sm">{selectedInvoice.tenant}</b>
              </div>
              <div>
                <span className="text-gray-400 block">Kỳ hóa đơn:</span>
                <b className="text-gray-900 dark:text-white">Tháng {selectedInvoice.month}</b>
              </div>
              <div>
                <span className="text-gray-400 block">Trạng thái:</span>
                <Badge variant={selectedInvoice.statusVariant} dot size="xs">
                  {selectedInvoice.statusText}
                </Badge>
              </div>
            </div>

            
            <div className="space-y-2">
              <span className="text-xs font-bold text-gray-900 dark:text-white uppercase tracking-wider block">
                Bảng kê các khoản mục:
              </span>

              <div className="border border-gray-100 dark:border-neutral-800 rounded-md divide-y divide-neutral-100 dark:divide-neutral-800 text-xs">
                
                <div className="flex justify-between p-2.5">
                  <span className="text-gray-700 dark:text-gray-300">1. Tiền thuê phòng</span>
                  <b className="text-gray-900 dark:text-white">{selectedInvoice.roomRent.toLocaleString("vi-VN")} đ</b>
                </div>

                
                <div className="flex justify-between p-2.5">
                  <div>
                    <span className="text-gray-700 dark:text-gray-300 block">2. Tiền điện tiêu thụ</span>
                    <span className="text-[10px] text-gray-400">
                      {selectedInvoice.elecUnits} kWh × {selectedInvoice.elecPrice.toLocaleString("vi-VN")} đ
                    </span>
                  </div>
                  <b className="text-gray-900 dark:text-white">{selectedInvoice.elecTotal.toLocaleString("vi-VN")} đ</b>
                </div>

                
                <div className="flex justify-between p-2.5">
                  <div>
                    <span className="text-gray-700 dark:text-gray-300 block">3. Tiền nước tiêu thụ</span>
                    <span className="text-[10px] text-gray-400">
                      {selectedInvoice.waterUnits} m³ × {selectedInvoice.waterPrice.toLocaleString("vi-VN")} đ
                    </span>
                  </div>
                  <b className="text-gray-900 dark:text-white">{selectedInvoice.waterTotal.toLocaleString("vi-VN")} đ</b>
                </div>

                
                {selectedInvoice.servicesDetail?.map((svc, idx) => (
                  <div key={idx} className="flex justify-between p-2.5 bg-gray-50/40 dark:bg-neutral-800/30">
                    <span className="text-gray-600 dark:text-gray-400">{4 + idx}. {svc.name}</span>
                    <b className="text-gray-800 dark:text-gray-200">{svc.amount.toLocaleString("vi-VN")} đ</b>
                  </div>
                ))}

                
                <div className="flex justify-between p-3.5 bg-[#61afef]/10 text-sm">
                  <span className="font-bold text-[#61afef]">TỔNG CỘNG THANH TOÁN:</span>
                  <b className="text-base font-extrabold text-[#61afef]">
                    {selectedInvoice.totalAmount.toLocaleString("vi-VN")} đ
                  </b>
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>

      
      <Modal
        isOpen={isQrModalOpen}
        onClose={() => setIsQrModalOpen(false)}
        title="Mã QR Chuyển khoản VietQR"
        maxWidth="max-w-md"
      >
        {selectedInvoice && (
          <div className="flex flex-col items-center text-center space-y-4">
            <div className="p-4 bg-white rounded-md border-2 border-[#61afef]/30 shadow-md">
              
              <img
                src={`https://img.vietqr.io/image/${bankConfig.bankId}-${bankConfig.accountNo}-compact2.png?amount=${selectedInvoice.totalAmount}&addInfo=${encodeURIComponent(
                  `TIEN TRO ${selectedInvoice.room} ${selectedInvoice.month}`
                )}&accountName=${encodeURIComponent(bankConfig.accountName)}`}
                alt="VietQR Payment Code"
                className="w-56 h-56 object-contain rounded-md"
              />
            </div>

            <div className="space-y-1 text-xs text-gray-600 dark:text-gray-300 w-full bg-gray-50 dark:bg-neutral-800/60 p-3.5 rounded-md text-left">
              <div className="flex justify-between">
                <span className="text-gray-400">Ngân hàng:</span>
                <b className="text-gray-900 dark:text-white">{bankConfig.bankName}</b>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Số tài khoản:</span>
                <b className="text-[#61afef] font-mono text-sm">{bankConfig.accountNo}</b>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Chủ tài khoản:</span>
                <b className="text-gray-900 dark:text-white">{bankConfig.accountName}</b>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Số tiền:</span>
                <b className="text-[#98c379] font-extrabold text-sm">{selectedInvoice.totalAmount.toLocaleString("vi-VN")} đ</b>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Nội dung chuyển khoản:</span>
                <b className="text-[#c678dd] font-mono">{`TIEN TRO ${selectedInvoice.room} ${selectedInvoice.month}`}</b>
              </div>
            </div>

            <p className="text-[11px] text-gray-400 leading-relaxed">
              Khách thuê mở App ngân hàng quét mã QR trên để hệ thống tự động điền đúng Số tài khoản, Số tiền và Nội dung.
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
}
