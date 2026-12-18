import { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import {
  AlertCircle,
  ArrowDownLeft,
  ArrowUpRight,
  Calendar,
  FileSpreadsheet,
  Loader2,
  Plus,
  RefreshCw,
  Search,
  Wallet,
} from "lucide-react";
import { useUser } from "../../context/UserContext";
import Modal from "../ui/Modal";
import api from "../util/api";

const CATEGORY_LABELS = {
  MAINTENANCE: "Bảo trì / Sửa chữa",
  REPAIR: "Sửa chữa / Cải tạo",
  UTILITY: "Điện nước / Tiện ích",
  SERVICE: "Dịch vụ",
  OPERATION: "Vận hành",
  SALARY: "Lương / Nhân sự",
  MARKETING: "Marketing / Quảng cáo",
  INFRASTRUCTURE: "Hạ tầng / Máy chủ",
  OTHER: "Khác",
};

const MONTH_OPTIONS = Array.from({ length: 12 }, (_, i) => ({
  value: String(i + 1),
  label: `Tháng ${i + 1}`,
}));

const formatDateTime = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const mapTransaction = (row) => ({
  id: row.id,
  date: row.date,
  dateLabel: formatDateTime(row.date),
  type: row.type,
  amount: Number(row.amount) || 0,
  sender: row.partnerName || "Không xác định",
  role: CATEGORY_LABELS[row.partnerRole] || row.partnerRole || "",
  room: row.roomName || "",
  content: row.description || "",
  method: row.method || "Không xác định",
});

export default function CashFlowPage() {
  const { user } = useUser();
  const location = useLocation();
  const isAdmin =
    user?.role === "SUPER_ADMIN" || location.pathname.startsWith("/admin");

  const activeRoleView = isAdmin ? "ADMIN" : "LANDLORD";
  const [filterType, setFilterType] = useState("ALL");
  const [filterMonth, setFilterMonth] = useState("ALL");
  const [filterYear, setFilterYear] = useState("ALL");
  const [filterHouse, setFilterHouse] = useState("ALL");
  const [searchTerm, setSearchTerm] = useState("");

  const [transactions, setTransactions] = useState([]);
  const [houses, setHouses] = useState([]);
  const [summary, setSummary] = useState({ totalIn: 0, totalOut: 0, profit: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [isExpenseOpen, setIsExpenseOpen] = useState(false);
  const [expenseRooms, setExpenseRooms] = useState([]);
  const [savingExpense, setSavingExpense] = useState(false);
  const [expenseError, setExpenseError] = useState("");
  const [expenseForm, setExpenseForm] = useState({
    title: "",
    amount: "",
    category: "MAINTENANCE",
    roomId: "",
    payeeName: "",
    expenseDate: new Date().toISOString().slice(0, 10),
  });

  useEffect(() => {
    if (isAdmin) {
      setHouses([]);
      return;
    }
    let cancelled = false;

    const loadHouses = async () => {
      try {
        const data = await api.get("/house/all");
        if (cancelled) return;
        const list = Array.isArray(data) ? data : [];
        setHouses(
          list.map((house) => ({
            id: String(house.id),
            name: house.name || "Dãy trọ",
          }))
        );
      } catch {
        if (!cancelled) setHouses([]);
      }
    };

    loadHouses();
    return () => {
      cancelled = true;
    };
  }, [isAdmin]);

  useEffect(() => {
    let cancelled = false;

    const loadCashFlow = async () => {
      setLoading(true);
      setError("");
      try {
        const data = await api.get(
          "/expenses/cashflow",
          filterHouse === "ALL" ? undefined : { params: { house_id: filterHouse } }
        );
        if (cancelled) return;

        const rows = Array.isArray(data?.transactions) ? data.transactions : [];
        setTransactions(rows.map(mapTransaction));

        const totalIn = Number(data?.summary?.totalIn) || 0;
        const totalOut = Number(data?.summary?.totalOut) || 0;
        setSummary({
          totalIn,
          totalOut,
          profit: Number(data?.summary?.profit) || totalIn - totalOut,
        });
      } catch (err) {
        if (cancelled) return;
        setTransactions([]);
        setSummary({ totalIn: 0, totalOut: 0, profit: 0 });
        setError(err.message || "Không tải được dữ liệu dòng tiền");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadCashFlow();
    return () => {
      cancelled = true;
    };
  }, [reloadKey, filterHouse]);

  const availableYears = useMemo(() => {
    const years = transactions
      .map((item) => {
        const date = new Date(item.date);
        return Number.isNaN(date.getTime()) ? null : date.getFullYear();
      })
      .filter((year) => year !== null);

    years.push(new Date().getFullYear());
    return [...new Set(years)].sort((a, b) => b - a);
  }, [transactions]);

  const periodData = useMemo(() => {
    return transactions.filter((item) => {
      const date = new Date(item.date);
      if (Number.isNaN(date.getTime())) {
        return filterMonth === "ALL" && filterYear === "ALL";
      }

      const matchMonth =
        filterMonth === "ALL" || date.getMonth() + 1 === Number(filterMonth);
      const matchYear =
        filterYear === "ALL" || date.getFullYear() === Number(filterYear);

      return matchMonth && matchYear;
    });
  }, [transactions, filterMonth, filterYear]);

  const filteredData = useMemo(() => {
    const searchLower = searchTerm.trim().toLowerCase();

    return periodData.filter((item) => {
      const matchType = filterType === "ALL" || item.type === filterType;
      if (!matchType) return false;
      if (!searchLower) return true;

      return (
        item.sender.toLowerCase().includes(searchLower) ||
        item.content.toLowerCase().includes(searchLower) ||
        (item.role && item.role.toLowerCase().includes(searchLower)) ||
        (item.room && item.room.toLowerCase().includes(searchLower)) ||
        item.dateLabel.toLowerCase().includes(searchLower)
      );
    });
  }, [periodData, filterType, searchTerm]);

  const periodSummary = useMemo(() => {
    if (filterMonth === "ALL" && filterYear === "ALL") return summary;

    let totalIn = 0;
    let totalOut = 0;
    periodData.forEach((item) => {
      if (item.type === "IN") {
        totalIn += item.amount;
      } else {
        totalOut += item.amount;
      }
    });

    return { totalIn, totalOut, profit: totalIn - totalOut };
  }, [summary, periodData, filterMonth, filterYear]);

  const totalInCount = periodData.filter((item) => item.type === "IN").length;
  const totalOutCount = periodData.length - totalInCount;
  const balance = periodSummary.profit;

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
      `"${item.dateLabel}"`,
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
      [headers.join(","), ...rows.map((row) => row.join(","))].join("\r\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const dateStr = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.setAttribute(
      "download",
      `dong_tien_${activeRoleView.toLowerCase()}_${dateStr}.csv`,
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const openExpenseModal = async () => {
    setExpenseError("");
    setExpenseForm({
      title: "",
      amount: "",
      category: "MAINTENANCE",
      roomId: "",
      payeeName: "",
      expenseDate: new Date().toISOString().slice(0, 10),
    });
    setIsExpenseOpen(true);

    if (isAdmin) return;
    try {
      const list = await api.get("/api/rooms/landlord_get_room");
      setExpenseRooms(Array.isArray(list) ? list : []);
    } catch {
      setExpenseRooms([]);
    }
  };

  const handleCreateExpense = async (e) => {
    e.preventDefault();
    if (!expenseForm.title.trim()) {
      setExpenseError("Vui lòng nhập nội dung chi phí");
      return;
    }
    if (!expenseForm.amount || Number(expenseForm.amount) <= 0) {
      setExpenseError("Số tiền phải lớn hơn 0");
      return;
    }

    setSavingExpense(true);
    setExpenseError("");
    try {
      await api.post("/expenses/", {
        title: expenseForm.title.trim(),
        amount: Number(expenseForm.amount),
        category: expenseForm.category,
        roomId: expenseForm.roomId || null,
        payeeName: expenseForm.payeeName.trim() || null,
        expenseDate: expenseForm.expenseDate
          ? `${expenseForm.expenseDate}T00:00:00`
          : null,
      });
      setIsExpenseOpen(false);
      setReloadKey((key) => key + 1);
    } catch (err) {
      setExpenseError(err.message || "Không thêm được chi phí");
    } finally {
      setSavingExpense(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 border-b border-gray-100 pb-2 sm:flex-row sm:items-center sm:justify-between dark:border-neutral-800">
        <div>
          <h1 className="flex items-center gap-2 text-xl font-bold text-gray-900 sm:text-2xl dark:text-white">
            <Wallet className="h-6 w-6 text-neutral-800 dark:text-neutral-100" />
            Quản lý dòng tiền ra vào
          </h1>
          <p className="mt-1 text-xs text-gray-500 sm:text-sm dark:text-gray-400">
            Theo dõi chi tiết các giao dịch tiền vào, tiền ra và đối soát doanh
            thu
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={openExpenseModal}
            className="inline-flex items-center justify-center gap-2 rounded-md bg-neutral-900 px-3.5 py-2 text-xs font-medium text-white shadow-xs transition-colors duration-150 hover:bg-neutral-800 active:scale-95 sm:text-sm dark:border dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100 dark:hover:bg-neutral-700"
          >
            <Plus className="h-4 w-4" />
            <span>Thêm chi phí</span>
          </button>
          <button
            type="button"
            onClick={handleExportExcel}
            disabled={loading || filteredData.length === 0}
            className="inline-flex items-center justify-center gap-2 rounded-sm border border-neutral-300 bg-white px-3.5 py-2 text-xs font-medium text-neutral-800 shadow-xs transition-colors duration-150 hover:bg-neutral-100 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100 dark:hover:bg-neutral-800"
          >
            <FileSpreadsheet className="h-4 w-4 text-neutral-800 dark:text-neutral-100" />
            <span>Xuất sang Excel</span>
          </button>
        </div>
      </div>

      {loading && (
        <div className="flex min-h-[360px] items-center justify-center rounded-sm border border-gray-200 bg-white shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
          <div className="text-center">
            <Loader2 className="mx-auto mb-3 h-8 w-8 animate-spin text-[#61afef]" />
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Đang tải dữ liệu dòng tiền...
            </p>
          </div>
        </div>
      )}

      {!loading && error && (
        <div className="flex flex-col items-start justify-between gap-3 rounded-sm border border-[#e06c75]/30 bg-[#e06c75]/10 px-4 py-3 text-sm text-[#e06c75] sm:flex-row sm:items-center">
          <span className="flex items-start gap-2">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            {error}
          </span>
          <button
            type="button"
            onClick={() => setReloadKey((key) => key + 1)}
            className="inline-flex items-center gap-1.5 rounded-sm border border-[#e06c75]/40 px-3 py-1.5 text-xs font-semibold transition hover:bg-[#e06c75]/10"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Thử lại
          </button>
        </div>
      )}

      {!loading && !error && (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="relative flex flex-col justify-between overflow-hidden rounded-sm border border-gray-200 bg-white p-4 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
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
                  +{periodSummary.totalIn.toLocaleString("vi-VN")} đ
                </h3>
                <p className="mt-1 text-xs text-gray-600 dark:text-gray-500">
                  {activeRoleView === "LANDLORD"
                    ? "Tiền phòng & phí dịch vụ"
                    : "Phí gói cước đăng ký"}
                </p>
              </div>
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-[#98c379]" />
            </div>

            <div className="relative flex flex-col justify-between overflow-hidden rounded-sm border border-gray-200 bg-white p-4 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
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
                  -{periodSummary.totalOut.toLocaleString("vi-VN")} đ
                </h3>
                <p className="mt-1 text-xs text-gray-600 dark:text-gray-500">
                  {activeRoleView === "LANDLORD"
                    ? "Điện nước, bảo trì & tiện ích"
                    : "Máy chủ, SMS & dịch vụ đối tác"}
                </p>
              </div>
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-[#e06c75]" />
            </div>

            <div className="relative flex flex-col justify-between overflow-hidden rounded-sm border border-gray-200 bg-white p-4 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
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
                  {balance >= 0 ? "+" : ""}
                  {balance.toLocaleString("vi-VN")} đ
                </h3>
                <p className="mt-1 text-xs text-gray-600 dark:text-gray-500">
                  Chênh lệch thu trừ chi thực tế
                </p>
              </div>
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-[#61afef]" />
            </div>
          </div>

          <div className="overflow-hidden rounded-sm border border-gray-200 bg-white shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
            <div className="flex flex-col gap-3 border-b border-gray-100 p-4 md:flex-row md:items-center md:justify-between dark:border-neutral-800">
              <div className="flex items-center gap-1.5 rounded-lg bg-gray-100 p-1 dark:bg-neutral-800">
                <button
                  type="button"
                  onClick={() => setFilterType("ALL")}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                    filterType === "ALL"
                      ? "bg-white text-gray-900 shadow-sm dark:bg-neutral-900 dark:text-white"
                      : "text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
                  }`}
                >
                  Tất cả ({periodData.length})
                </button>
                <button
                  type="button"
                  onClick={() => setFilterType("IN")}
                  className={`flex items-center gap-1 rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                    filterType === "IN"
                      ? "bg-emerald-50 text-emerald-700 shadow-sm dark:bg-emerald-950/60 dark:text-emerald-400"
                      : "text-gray-600 hover:text-emerald-600 dark:text-gray-400"
                  }`}
                >
                  <ArrowDownLeft className="h-3.5 w-3.5 text-emerald-500" />
                  Tiền vào ({totalInCount})
                </button>
                <button
                  type="button"
                  onClick={() => setFilterType("OUT")}
                  className={`flex items-center gap-1 rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                    filterType === "OUT"
                      ? "bg-rose-50 text-rose-700 shadow-sm dark:bg-rose-950/60 dark:text-rose-400"
                      : "text-gray-600 hover:text-rose-600 dark:text-gray-400"
                  }`}
                >
                  <ArrowUpRight className="h-3.5 w-3.5 text-rose-500" />
                  Tiền ra ({totalOutCount})
                </button>
              </div>

              <div className="flex items-center gap-2">
                {!isAdmin && (
                  <select
                    value={filterHouse}
                    onChange={(e) => setFilterHouse(e.target.value)}
                    className="rounded-md border border-gray-200 bg-white px-2.5 py-1.5 text-xs font-medium text-gray-700 outline-none transition focus:border-[#61afef] dark:border-neutral-700 dark:bg-neutral-800 dark:text-gray-200"
                  >
                    <option value="ALL">Tất cả dãy nhà</option>
                    {houses.map((house) => (
                      <option key={house.id} value={house.id}>
                        {house.name}
                      </option>
                    ))}
                  </select>
                )}

                <select
                  value={filterMonth}
                  onChange={(e) => setFilterMonth(e.target.value)}
                  className="rounded-md border border-gray-200 bg-white px-2.5 py-1.5 text-xs font-medium text-gray-700 outline-none transition focus:border-[#61afef] dark:border-neutral-700 dark:bg-neutral-800 dark:text-gray-200"
                >
                  <option value="ALL">Tất cả tháng</option>
                  {MONTH_OPTIONS.map((month) => (
                    <option key={month.value} value={month.value}>
                      {month.label}
                    </option>
                  ))}
                </select>

                <select
                  value={filterYear}
                  onChange={(e) => setFilterYear(e.target.value)}
                  className="rounded-md border border-gray-200 bg-white px-2.5 py-1.5 text-xs font-medium text-gray-700 outline-none transition focus:border-[#61afef] dark:border-neutral-700 dark:bg-neutral-800 dark:text-gray-200"
                >
                  <option value="ALL">Tất cả năm</option>
                  {availableYears.map((year) => (
                    <option key={year} value={String(year)}>
                      {year}
                    </option>
                  ))}
                </select>
              </div>

              <div className="relative max-w-sm flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 dark:text-gray-500" />
                <input
                  type="text"
                  placeholder="Tìm theo người gửi, phòng, nội dung..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full rounded-lg border border-gray-200 bg-white py-1.5 pl-9 pr-3 text-xs text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 sm:text-sm dark:border-neutral-700 dark:bg-neutral-800 dark:text-white"
                />
              </div>
            </div>

            {filterHouse !== "ALL" && (
              <p className="border-b border-gray-100 bg-gray-50/80 px-4 py-2 text-[11px] text-gray-600 dark:border-neutral-800 dark:bg-neutral-800/40 dark:text-gray-400">
                Đang lọc theo một dãy nhà: chưa gồm chi phí chung và phí gói dịch vụ.
              </p>
            )}

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-100/80 text-[11px] font-semibold uppercase tracking-wider text-gray-600 dark:border-neutral-800 dark:bg-neutral-800/80 dark:text-gray-300">
                    <th className="px-4 py-3.5">Thời gian</th>
                    <th className="px-4 py-3.5 text-center">Dòng tiền</th>
                    <th className="px-4 py-3.5 text-right">Số tiền</th>
                    <th className="px-4 py-3.5">Người gửi / Đối tượng</th>
                    <th className="px-4 py-3.5">Nội dung giao dịch</th>
                    <th className="px-4 py-3.5">Phương thức</th>
                  </tr>
                </thead>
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
                          <td className="whitespace-nowrap px-4 py-3.5 text-gray-700 dark:text-gray-300">
                            <div className="flex items-center gap-1.5 text-xs font-medium sm:text-sm">
                              <Calendar className="h-3.5 w-3.5 shrink-0 text-gray-400" />
                              <span>{item.dateLabel}</span>
                            </div>
                          </td>

                          <td className="whitespace-nowrap px-4 py-3.5 text-center">
                            {isIncome ? (
                              <span className="inline-flex items-center gap-1 rounded-md border border-emerald-200/60 bg-emerald-100/70 px-2.5 py-1 text-xs font-semibold text-emerald-800 dark:border-emerald-800/50 dark:bg-emerald-950/60 dark:text-emerald-300">
                                <ArrowDownLeft className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                                Tiền vào
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 rounded-md border border-rose-200/60 bg-rose-100/70 px-2.5 py-1 text-xs font-semibold text-rose-800 dark:border-rose-800/50 dark:bg-rose-950/60 dark:text-rose-300">
                                <ArrowUpRight className="h-3.5 w-3.5 text-rose-600 dark:text-rose-400" />
                                Tiền ra
                              </span>
                            )}
                          </td>

                          <td className="whitespace-nowrap px-4 py-3.5 text-right">
                            <span
                              className={`font-mono text-sm font-bold sm:text-base ${
                                isIncome
                                  ? "text-emerald-600 dark:text-emerald-400"
                                  : "text-rose-600 dark:text-rose-400"
                              }`}
                            >
                              {isIncome ? "+" : "-"}
                              {item.amount.toLocaleString("vi-VN")} đ
                            </span>
                          </td>

                          <td className="px-4 py-3.5">
                            <div className="flex flex-col">
                              <div className="flex items-center gap-2">
                                <span className="font-semibold text-gray-900 dark:text-gray-100">
                                  {item.sender}
                                </span>
                                {item.room && (
                                  <span className="rounded border border-gray-200 bg-gray-100 px-1.5 py-0.5 text-[10px] font-semibold text-gray-700 dark:border-neutral-700 dark:bg-neutral-800 dark:text-gray-300">
                                    {item.room}
                                  </span>
                                )}
                              </div>
                              <span className="mt-0.5 text-[11px] text-gray-500 dark:text-gray-400">
                                {item.role}
                              </span>
                            </div>
                          </td>

                          <td className="max-w-xs px-4 py-3.5 sm:max-w-md">
                            <p className="font-medium text-gray-800 dark:text-gray-200">
                              {item.content}
                            </p>
                          </td>

                          <td className="whitespace-nowrap px-4 py-3.5">
                            <span className="rounded-md border border-gray-200 bg-gray-100 px-2.5 py-1 text-xs text-gray-600 dark:border-neutral-700 dark:bg-neutral-800 dark:text-gray-300">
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
                        <Wallet className="mx-auto mb-2 h-10 w-10 text-gray-300 dark:text-neutral-700" />
                        <p className="text-sm font-medium">
                          {transactions.length === 0
                            ? "Chưa có giao dịch nào"
                            : "Không tìm thấy giao dịch nào phù hợp"}
                        </p>
                        <p className="mt-1 text-xs text-gray-400">
                          {transactions.length === 0
                            ? "Các giao dịch thu chi sẽ xuất hiện tại đây."
                            : "Hãy thử thay đổi bộ lọc hoặc từ khóa tìm kiếm."}
                        </p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between border-t border-gray-100 bg-gray-50/70 px-4 py-3 text-xs text-gray-500 dark:border-neutral-800 dark:bg-neutral-900 dark:text-gray-400">
              <span>
                Hiển thị{" "}
                <strong className="text-gray-800 dark:text-gray-200">
                  {filteredData.length}
                </strong>{" "}
                / {periodData.length} giao dịch
              </span>
              <span>
                Tổng thu: {periodSummary.totalIn.toLocaleString("vi-VN")} đ · Tổng
                chi: {periodSummary.totalOut.toLocaleString("vi-VN")} đ
              </span>
            </div>
          </div>
        </>
      )}

      <Modal
        isOpen={isExpenseOpen}
        onClose={() => setIsExpenseOpen(false)}
        title="Thêm chi phí"
        description="Ghi lại các khoản chi như sửa chữa, điện nước, lương..."
        maxWidth="max-w-lg"
        footer={
          <>
            <button
              type="button"
              onClick={() => setIsExpenseOpen(false)}
              className="rounded-md px-4 py-2 text-xs font-semibold text-neutral-600 transition hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800"
            >
              Hủy
            </button>
            <button
              type="submit"
              form="expense-form"
              disabled={savingExpense}
              className="inline-flex items-center gap-2 rounded-md bg-neutral-900 px-5 py-2 text-xs font-semibold text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-60 dark:border dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100 dark:hover:bg-neutral-700"
            >
              {savingExpense && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {savingExpense ? "Đang lưu..." : "Thêm chi phí"}
            </button>
          </>
        }
      >
        <form id="expense-form" onSubmit={handleCreateExpense} className="space-y-4">
          {expenseError && (
            <div className="rounded-md border border-[#e06c75]/30 bg-[#e06c75]/10 px-3 py-2 text-xs font-semibold text-[#e06c75]">
              {expenseError}
            </div>
          )}

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
              Nội dung chi <span className="text-[#e06c75]">*</span>
            </label>
            <input
              type="text"
              value={expenseForm.title}
              onChange={(e) =>
                setExpenseForm({ ...expenseForm, title: e.target.value })
              }
              placeholder="VD: Sửa ống nước phòng 1"
              className="w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-[#61afef] dark:border-neutral-700 dark:bg-neutral-800 dark:text-white"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                Số tiền <span className="text-[#e06c75]">*</span>
              </label>
              <input
                type="number"
                min="0"
                value={expenseForm.amount}
                onChange={(e) =>
                  setExpenseForm({ ...expenseForm, amount: e.target.value })
                }
                placeholder="VD: 500000"
                className="w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-[#61afef] dark:border-neutral-700 dark:bg-neutral-800 dark:text-white"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                Loại chi phí
              </label>
              <select
                value={expenseForm.category}
                onChange={(e) =>
                  setExpenseForm({ ...expenseForm, category: e.target.value })
                }
                className="w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-[#61afef] dark:border-neutral-700 dark:bg-neutral-800 dark:text-white"
              >
                {Object.entries(CATEGORY_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {!isAdmin && expenseRooms.length > 0 && (
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                Phòng liên quan
              </label>
              <select
                value={expenseForm.roomId}
                onChange={(e) =>
                  setExpenseForm({ ...expenseForm, roomId: e.target.value })
                }
                className="w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-[#61afef] dark:border-neutral-700 dark:bg-neutral-800 dark:text-white"
              >
                <option value="">Không chọn</option>
                {expenseRooms.map((room) => (
                  <option key={room.id} value={room.id}>
                    {room.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                Người nhận tiền
              </label>
              <input
                type="text"
                value={expenseForm.payeeName}
                onChange={(e) =>
                  setExpenseForm({ ...expenseForm, payeeName: e.target.value })
                }
                placeholder="VD: Thợ sửa ống nước"
                className="w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-[#61afef] dark:border-neutral-700 dark:bg-neutral-800 dark:text-white"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                Ngày chi
              </label>
              <input
                type="date"
                value={expenseForm.expenseDate}
                onChange={(e) =>
                  setExpenseForm({ ...expenseForm, expenseDate: e.target.value })
                }
                className="w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-[#61afef] dark:border-neutral-700 dark:bg-neutral-800 dark:text-white"
              />
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
}
