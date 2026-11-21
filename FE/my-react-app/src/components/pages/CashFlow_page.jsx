import React, { useState, useMemo, useEffect } from "react";
import { useLocation } from "react-router-dom";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Download,
  Search,
  Wallet,
  TrendingUp,
  TrendingDown,
  Calendar,
  Filter,
  FileSpreadsheet,
  CheckCircle2,
  Building,
  ShieldCheck,
} from "lucide-react";
import { useUser } from "../../context/UserContext";

// Dữ liệu mẫu chuẩn bị cho cả 2 vai trò: Chủ trọ (Landlord) và Quản trị viên (Admin)
const MOCK_LANDLORD_TRANSACTIONS = [
  {
    id: "GD-TR-1082",
    date: "2026-11-21 15:30",
    type: "IN",
    amount: 3500000,
    sender: "Nguyễn Văn Hùng",
    role: "Khách thuê",
    room: "P.201",
    content: "Đóng tiền trọ tháng 11/2026",
    method: "Chuyển khoản VietQR",
    status: "COMPLETED",
  },
  {
    id: "GD-TR-1081",
    date: "2026-11-21 11:15",
    type: "IN",
    amount: 450000,
    sender: "Trần Thị Mai Anh",
    role: "Khách thuê",
    room: "P.104",
    content: "Đóng phí dùng dịch vụ (Wifi, rác & giữ xe tháng 11)",
    method: "Ví điện tử MoMo",
    status: "COMPLETED",
  },
  {
    id: "GD-TR-1080",
    date: "2026-11-20 18:20",
    type: "OUT",
    amount: 1850000,
    sender: "Công ty Điện lực EVN",
    role: "Đơn vị điện lực",
    room: "Dãy A",
    content: "Thanh toán hóa đơn điện sinh hoạt dãy trọ khu A",
    method: "Chuyển khoản ngân hàng",
    status: "COMPLETED",
  },
  {
    id: "GD-TR-1079",
    date: "2026-11-20 10:00",
    type: "IN",
    amount: 2800000,
    sender: "Lê Hoàng Long",
    role: "Khách thuê",
    room: "P.303",
    content: "Đóng tiền trọ và điện nước tháng 11/2026",
    method: "Chuyển khoản VietQR",
    status: "COMPLETED",
  },
  {
    id: "GD-TR-1078",
    date: "2026-11-19 16:45",
    type: "OUT",
    amount: 350000,
    sender: "Nguyễn Văn Nam",
    role: "Thợ kỹ thuật sửa chữa",
    room: "P.102",
    content: "Chi phí thay linh kiện vòi nước & ống xả phòng 102",
    method: "Tiền mặt",
    status: "COMPLETED",
  },
  {
    id: "GD-TR-1077",
    date: "2026-11-19 09:20",
    type: "IN",
    amount: 200000,
    sender: "Phạm Thùy Linh",
    role: "Khách thuê",
    room: "P.205",
    content: "Đóng phí dùng dịch vụ internet cáp quang 2 tháng",
    method: "Chuyển khoản VietQR",
    status: "COMPLETED",
  },
  {
    id: "GD-TR-1076",
    date: "2026-11-18 14:10",
    type: "OUT",
    amount: 500000,
    sender: "Công ty Môi trường Đô thị",
    role: "Dịch vụ tiện ích",
    room: null,
    content: "Chi phí thu gom rác định kỳ toàn bộ khu trọ tháng 11",
    method: "Chuyển khoản",
    status: "COMPLETED",
  },
  {
    id: "GD-TR-1075",
    date: "2026-11-17 19:05",
    type: "IN",
    amount: 4000000,
    sender: "Đặng Minh Quân",
    role: "Khách thuê",
    room: "P.101",
    content: "Đóng tiền trọ và tiền cọc phòng ký mới",
    method: "Chuyển khoản VietQR",
    status: "COMPLETED",
  },
  {
    id: "GD-TR-1074",
    date: "2026-11-16 08:30",
    type: "OUT",
    amount: 650000,
    sender: "Nhà mạng Viettel Telecom",
    role: "Nhà cung cấp viễn thông",
    room: null,
    content: "Cước thuê bao internet cáp quang dãy trọ",
    method: "Tự động trích nợ",
    status: "COMPLETED",
  },
  {
    id: "GD-TR-1073",
    date: "2026-11-15 11:40",
    type: "IN",
    amount: 3200000,
    sender: "Hoàng Gia Bảo",
    role: "Khách thuê",
    room: "P.301",
    content: "Đóng tiền trọ tháng 11/2026",
    method: "Chuyển khoản VietQR",
    status: "COMPLETED",
  },
];

const MOCK_ADMIN_TRANSACTIONS = [
  {
    id: "GD-AD-5021",
    date: "2026-11-21 16:00",
    type: "IN",
    amount: 1200000,
    sender: "Trần Văn Thành",
    role: "Chủ trọ VIP",
    room: "Nhà trọ Hạnh Phúc",
    content: "Đóng gói cước Quản lý Chuyên nghiệp (12 tháng)",
    method: "Cổng thanh toán PayOS",
    status: "COMPLETED",
  },
  {
    id: "GD-AD-5020",
    date: "2026-11-21 14:10",
    type: "IN",
    amount: 600000,
    sender: "Vũ Thị Kim Oanh",
    role: "Chủ trọ",
    room: "Khu trọ Nam Long",
    content: "Đóng gói cước Cơ Bản gia hạn 6 tháng",
    method: "Chuyển khoản VietQR",
    status: "COMPLETED",
  },
  {
    id: "GD-AD-5019",
    date: "2026-11-20 20:30",
    type: "OUT",
    amount: 2500000,
    sender: "Hạ tầng đám mây AWS",
    role: "Hạ tầng Cloud",
    room: null,
    content: "Chi phí máy chủ EC2, RDS Database và S3 Cloud Storage",
    method: "Thẻ thanh toán Quốc tế",
    status: "COMPLETED",
  },
  {
    id: "GD-AD-5018",
    date: "2026-11-20 11:05",
    type: "IN",
    amount: 2400000,
    sender: "Lê Đình Khôi",
    role: "Chủ trọ Doanh Nghiệp",
    room: "Khu 120 phòng",
    content: "Đóng gói cước Doanh Nghiệp nâng cao (12 tháng)",
    method: "Chuyển khoản VietQR",
    status: "COMPLETED",
  },
  {
    id: "GD-AD-5017",
    date: "2026-11-19 15:40",
    type: "OUT",
    amount: 800000,
    sender: "Dịch vụ SMS Brandname eSMS",
    role: "Đối tác viễn thông",
    room: null,
    content: "Chi phí tin nhắn SMS OTP và thông báo tự động",
    method: "Chuyển khoản",
    status: "COMPLETED",
  },
  {
    id: "GD-AD-5016",
    date: "2026-11-19 09:15",
    type: "IN",
    amount: 300000,
    sender: "Nguyễn Thị Cẩm",
    role: "Chủ trọ",
    room: "Nhà trọ Cẩm Tú",
    content: "Đóng gói cước Starter (3 tháng)",
    method: "Ví điện tử MoMo",
    status: "COMPLETED",
  },
  {
    id: "GD-AD-5015",
    date: "2026-11-18 17:50",
    type: "OUT",
    amount: 1500000,
    sender: "Cổng thanh toán PayOS Gateway",
    role: "Cổng thanh toán",
    room: null,
    content: "Phí duy trì cổng thanh toán tự động và đối soát giao dịch",
    method: "Trừ phí trực tiếp",
    status: "COMPLETED",
  },
  {
    id: "GD-AD-5014",
    date: "2026-11-17 10:25",
    type: "IN",
    amount: 1200000,
    sender: "Phan Minh Đức",
    role: "Chủ trọ VIP",
    room: "Minh Đức Home",
    content: "Đóng gói cước Quản lý Chuyên nghiệp (12 tháng)",
    method: "Chuyển khoản VietQR",
    status: "COMPLETED",
  },
];

export default function CashFlowPage() {
  const { user } = useUser();
  const location = useLocation();
  const isAdmin = user?.role === "SUPER_ADMIN" || location.pathname.startsWith("/admin");

  const activeRoleView = isAdmin ? "ADMIN" : "LANDLORD";
  const [filterType, setFilterType] = useState("ALL"); // ALL | IN | OUT
  const [searchTerm, setSearchTerm] = useState("");
  const [timeFilter, setTimeFilter] = useState("month"); // all | month | week

  // Dữ liệu theo vai trò được chọn
  const rawData =
    activeRoleView === "ADMIN"
      ? MOCK_ADMIN_TRANSACTIONS
      : MOCK_LANDLORD_TRANSACTIONS;

  // Lọc dữ liệu theo loại và từ khóa tìm kiếm
  const filteredData = useMemo(() => {
    return rawData.filter((item) => {
      const matchType =
        filterType === "ALL" ? true : item.type === filterType;
      const searchLower = searchTerm.toLowerCase();
      const matchSearch =
        item.sender.toLowerCase().includes(searchLower) ||
        item.content.toLowerCase().includes(searchLower) ||
        (item.role && item.role.toLowerCase().includes(searchLower)) ||
        (item.room && item.room.toLowerCase().includes(searchLower)) ||
        item.date.includes(searchLower);
      return matchType && matchSearch;
    });
  }, [rawData, filterType, searchTerm]);

  // Thống kê nhanh: Tiền vào, tiền ra và số dư
  const stats = useMemo(() => {
    const totalIn = rawData
      .filter((item) => item.type === "IN")
      .reduce((sum, item) => sum + item.amount, 0);

    const totalOut = rawData
      .filter((item) => item.type === "OUT")
      .reduce((sum, item) => sum + item.amount, 0);

    const balance = totalIn - totalOut;

    return { totalIn, totalOut, balance, count: rawData.length };
  }, [rawData]);

  // Hàm xuất file Excel (CSV chuẩn UTF-8 kèm BOM mở không lỗi tiếng Việt trên Microsoft Excel)
  const handleExportExcel = () => {
    const headers = [
      "Thời gian",
      "Loại giao dịch",
      "Số tiền (VND)",
      "Người gửi / Đối tượng",
      "Vai trò",
      "Phòng / Khu vực",
      "Nội dung giao dịch",
      "Phương thức",
    ];

    const rows = filteredData.map((item) => [
      `"${item.date}"`,
      `"${item.type === "IN" ? "Tiền vào (+)" : "Tiền ra (-)"}"`,
      item.type === "IN" ? item.amount : -item.amount,
      `"${item.sender}"`,
      `"${item.role || ""}"`,
      `"${item.room || ""}"`,
      `"${item.content}"`,
      `"${item.method}"`,
    ]);

    const csvContent =
      "\uFEFF" +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\r\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const dateStr = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.setAttribute(
      "download",
      `dong_tien_${activeRoleView.toLowerCase()}_${dateStr}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* 1. Header Trang & Nút xuất Excel */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 border-b border-gray-100 dark:border-neutral-800">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Wallet className="h-6 w-6 text-neutral-800 dark:text-neutral-100" />
            Quản lý dòng tiền ra vào
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-gray-500 dark:text-gray-400">
            Theo dõi chi tiết các giao dịch tiền vào, tiền ra và đối soát doanh thu
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Nút Xuất Excel (neutral-800 light / 100 dark) */}
          <button
            type="button"
            onClick={handleExportExcel}
            className="inline-flex items-center justify-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-sm bg-white dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 text-neutral-800 dark:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-800 shadow-xs transition-colors duration-150 cursor-pointer active:scale-95"
          >
            <FileSpreadsheet className="h-4 w-4 text-neutral-800 dark:text-neutral-100" />
            <span>Xuất sang Excel</span>
          </button>
        </div>
      </div>

      {/* 2. Thống kê tiền vào / tiền ra và số dư (Đồng bộ dashboard, bỏ neon, bo góc rounded-sm tối thiểu) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Tổng tiền vào */}
        <div className="relative overflow-hidden rounded-sm bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 p-4 shadow-sm flex flex-col justify-between">
          <div className="flex items-start justify-between gap-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-500">
              Tổng tiền vào (Thu)
            </span>
            <ArrowDownLeft
              className="h-5 w-5 shrink-0 text-neutral-600 dark:text-neutral-300"
              strokeWidth={1.8}
            />
          </div>
          <div className="mt-3">
            <h3 className="text-2xl font-bold text-[#2f7d32] dark:text-[#98c379]">
              +{stats.totalIn.toLocaleString("vi-VN")} đ
            </h3>
            <p className="mt-1 text-xs text-gray-600 dark:text-gray-500">
              {activeRoleView === "LANDLORD"
                ? "Tiền phòng & phí dịch vụ"
                : "Phí gói cước đăng ký"}
            </p>
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-[#98c379]" />
        </div>

        {/* Tổng tiền ra */}
        <div className="relative overflow-hidden rounded-sm bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 p-4 shadow-sm flex flex-col justify-between">
          <div className="flex items-start justify-between gap-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-500">
              Tổng tiền ra (Chi)
            </span>
            <ArrowUpRight
              className="h-5 w-5 shrink-0 text-neutral-600 dark:text-neutral-300"
              strokeWidth={1.8}
            />
          </div>
          <div className="mt-3">
            <h3 className="text-2xl font-bold text-[#e06c75]">
              -{stats.totalOut.toLocaleString("vi-VN")} đ
            </h3>
            <p className="mt-1 text-xs text-gray-600 dark:text-gray-500">
              {activeRoleView === "LANDLORD"
                ? "Điện nước, bảo trì & tiện ích"
                : "Máy chủ, SMS & dịch vụ đối tác"}
            </p>
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-[#e06c75]" />
        </div>

        {/* Dòng tiền ròng (Số dư chênh lệch) */}
        <div className="relative overflow-hidden rounded-sm bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 p-4 shadow-sm flex flex-col justify-between">
          <div className="flex items-start justify-between gap-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-500">
              Dòng tiền ròng (Số dư)
            </span>
            <Wallet
              className="h-5 w-5 shrink-0 text-neutral-600 dark:text-neutral-300"
              strokeWidth={1.8}
            />
          </div>
          <div className="mt-3">
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
              {stats.balance >= 0 ? "+" : ""}
              {stats.balance.toLocaleString("vi-VN")} đ
            </h3>
            <p className="mt-1 text-xs text-gray-600 dark:text-gray-500">
              Chênh lệch thu trừ chi thực tế
            </p>
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-[#61afef]" />
        </div>
      </div>

      {/* 3. Bảng Quản Lý Dòng Tiền (Table) */}
      <div className="rounded-sm bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 shadow-sm overflow-hidden">
        {/* Bộ lọc và tìm kiếm */}
        <div className="p-4 border-b border-gray-100 dark:border-neutral-800 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          {/* Lọc Tiền vào / Tiền ra / Tất cả */}
          <div className="flex items-center gap-1.5 bg-gray-100 dark:bg-neutral-800 p-1 rounded-lg">
            <button
              type="button"
              onClick={() => setFilterType("ALL")}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition ${
                filterType === "ALL"
                  ? "bg-white dark:bg-neutral-900 text-gray-900 dark:text-white shadow-sm"
                  : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
              }`}
            >
              Tất cả ({rawData.length})
            </button>
            <button
              type="button"
              onClick={() => setFilterType("IN")}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-md text-xs font-semibold transition ${
                filterType === "IN"
                  ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 shadow-sm"
                  : "text-gray-600 dark:text-gray-400 hover:text-emerald-600"
              }`}
            >
              <ArrowDownLeft className="h-3.5 w-3.5 text-emerald-500" />
              Tiền vào ({rawData.filter((i) => i.type === "IN").length})
            </button>
            <button
              type="button"
              onClick={() => setFilterType("OUT")}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-md text-xs font-semibold transition ${
                filterType === "OUT"
                  ? "bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-400 shadow-sm"
                  : "text-gray-600 dark:text-gray-400 hover:text-rose-600"
              }`}
            >
              <ArrowUpRight className="h-3.5 w-3.5 text-rose-500" />
              Tiền ra ({rawData.filter((i) => i.type === "OUT").length})
            </button>
          </div>

          {/* Ô tìm kiếm */}
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 dark:text-gray-500" />
            <input
              type="text"
              placeholder="Tìm theo người gửi, phòng, nội dung..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs sm:text-sm rounded-lg border border-gray-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>
        </div>

        {/* Bảng dữ liệu dạng Zebra Striped (Đậm nhạt luân phiên hiện đại) */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="bg-gray-100/80 dark:bg-neutral-800/80 border-b border-gray-200 dark:border-neutral-800 text-gray-600 dark:text-gray-300 font-semibold uppercase tracking-wider text-[11px]">
                <th className="py-3.5 px-4">Thời gian</th>
                <th className="py-3.5 px-4 text-center">Dòng tiền</th>
                <th className="py-3.5 px-4 text-right">Số tiền</th>
                <th className="py-3.5 px-4">Người gửi / Đối tượng</th>
                <th className="py-3.5 px-4">Nội dung giao dịch</th>
                <th className="py-3.5 px-4">Phương thức</th>
              </tr>
            </thead>
            {/* Thân bảng với sọc đậm nhạt luân phiên (Zebra Striped Rows) */}
            <tbody className="divide-y divide-gray-100 dark:divide-neutral-800/80">
              {filteredData.length > 0 ? (
                filteredData.map((item, idx) => {
                  const isIncome = item.type === "IN";
                  return (
                    <tr
                      key={item.id}
                      className={`transition-colors duration-150 ${
                        idx % 2 === 0
                          ? "bg-white dark:bg-neutral-900"
                          : "bg-slate-50/80 dark:bg-neutral-800/40"
                      } hover:bg-blue-50/50 dark:hover:bg-neutral-800/90`}
                    >
                      {/* Cột 1: Thời gian */}
                      <td className="py-3.5 px-4 whitespace-nowrap text-gray-700 dark:text-gray-300">
                        <div className="flex items-center gap-1.5 font-medium text-xs sm:text-sm">
                          <Calendar className="h-3.5 w-3.5 text-gray-400 shrink-0" />
                          <span>{item.date}</span>
                        </div>
                      </td>

                      {/* Cột 2: Cột tiền vào / tiền ra (icon + chữ) */}
                      <td className="py-3.5 px-4 text-center whitespace-nowrap">
                        {isIncome ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100/70 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200/60 dark:border-emerald-800/50">
                            <ArrowDownLeft className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                            Tiền vào
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-100/70 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300 border border-rose-200/60 dark:border-rose-800/50">
                            <ArrowUpRight className="h-3.5 w-3.5 text-rose-600 dark:text-rose-400" />
                            Tiền ra
                          </span>
                        )}
                      </td>

                      {/* Cột 3: Số tiền (in đậm, màu xanh hoặc đỏ) */}
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <span
                          className={`font-mono font-bold text-sm sm:text-base ${
                            isIncome
                              ? "text-emerald-600 dark:text-emerald-400"
                              : "text-rose-600 dark:text-rose-400"
                          }`}
                        >
                          {isIncome ? "+" : "-"}
                          {item.amount.toLocaleString("vi-VN")} đ
                        </span>
                      </td>

                      {/* Cột 4: Tên người gửi, phòng, role (không có avatar) */}
                      <td className="py-3.5 px-4">
                        <div className="flex flex-col">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-gray-900 dark:text-gray-100">
                              {item.sender}
                            </span>
                            {item.room && (
                              <span className="px-1.5 py-0.5 text-[10px] font-semibold bg-gray-100 dark:bg-neutral-800 text-gray-700 dark:text-gray-300 rounded border border-gray-200 dark:border-neutral-700">
                                {item.room}
                              </span>
                            )}
                          </div>
                          <span className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5">
                            {item.role}
                          </span>
                        </div>
                      </td>

                      {/* Cột 5: Nội dung giao dịch */}
                      <td className="py-3.5 px-4 max-w-xs sm:max-w-md">
                        <p className="text-gray-800 dark:text-gray-200 font-medium">
                          {item.content}
                        </p>
                      </td>

                      {/* Cột 6: Phương thức */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className="text-xs text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-neutral-800 px-2.5 py-1 rounded-md border border-gray-200 dark:border-neutral-700">
                          {item.method}
                        </span>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td
                    colSpan={6}
                    className="py-12 text-center text-gray-500 dark:text-gray-400"
                  >
                    <Wallet className="h-10 w-10 mx-auto text-gray-300 dark:text-neutral-700 mb-2" />
                    <p className="font-medium text-sm">
                      Không tìm thấy giao dịch nào phù hợp
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      Hãy thử thay đổi bộ lọc hoặc từ khóa tìm kiếm
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Chân bảng: Thống kê số lượng hàng hiển thị */}
        <div className="py-3 px-4 bg-gray-50/70 dark:bg-neutral-900 border-t border-gray-100 dark:border-neutral-800 flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
          <span>
            Hiển thị{" "}
            <strong className="text-gray-800 dark:text-gray-200">
              {filteredData.length}
            </strong>{" "}
            / {rawData.length} giao dịch
          </span>
          <span className="italic">
            Hàng đậm nhạt luân phiên (Zebra Striping)
          </span>
        </div>
      </div>
    </div>
  );
}
