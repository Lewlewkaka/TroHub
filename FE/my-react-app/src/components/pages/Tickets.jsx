import { useState, useMemo, useEffect } from "react";
import {
  AlertCircle,
  Clock,
  CheckCircle2,
  XCircle,
  Users,
  MessageSquare,
  User,
  Loader2,
  ShieldCheck, // Icon cho hệ thống
  Layers, // Icon cho tất cả
} from "lucide-react";
import Badge from "../ui/Badge";
import api from "../util/api";

const TABS = [
  { id: "OPEN", label: "Chờ tiếp nhận", icon: AlertCircle },
  { id: "IN_PROGRESS", label: "Đang xử lý", icon: Clock },
  { id: "RESOLVED", label: "Đã giải quyết", icon: CheckCircle2 },
  { id: "CLOSED", label: "Đã đóng", icon: XCircle },
];

const STATUS_CONFIG = {
  OPEN: { label: "Chờ tiếp nhận", variant: "warning" },
  IN_PROGRESS: { label: "Đang xử lý", variant: "info" },
  RESOLVED: { label: "Đã giải quyết", variant: "success" },
  CLOSED: { label: "Đã đóng", variant: "neutral" },
};

const ROLE_CONFIG = {
  LANDLORD: {
    label: "Chủ trọ",
    cls: "bg-blue-100 text-blue-700 dark:bg-blue-950/50",
  },
  TENANT: {
    label: "Người thuê",
    cls: "bg-purple-100 text-purple-700 dark:bg-purple-950/50",
  },
  SUPER_ADMIN: {
    label: "Hệ thống",
    cls: "bg-rose-100 text-rose-700 dark:bg-rose-950/50",
  },
};

export default function Tickets() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("OPEN");

  // 👈 THÊM STATE MỚI: Lọc Nguồn ("ALL" hoặc "SYSTEM")
  const [sourceFilter, setSourceFilter] = useState("ALL");

  useEffect(() => {
    const fetchTickets = async () => {
      try {
        const data = await api.get("/api/ticket/all");
        setTickets(data);
      } catch (err) {
        console.error("Lỗi tải tickets:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchTickets();
  }, []);

  const statusCounts = useMemo(() => {
    const c = { OPEN: 0, IN_PROGRESS: 0, RESOLVED: 0, CLOSED: 0 };

    // Chỉ đếm những ticket thỏa mãn điều kiện Nguồn (System hay All)
    tickets
      .filter((t) => sourceFilter === "ALL" || t.senderRole === "SUPER_ADMIN")
      .forEach((t) => {
        c[t.status] = (c[t.status] || 0) + 1;
      });

    return c;
  }, [tickets, sourceFilter]);

  const filteredTickets = useMemo(() => {
    return tickets.filter((t) => {
      const matchSource =
        sourceFilter === "ALL" || t.senderRole === "SUPER_ADMIN";

      const matchStatus = t.status === statusFilter;

      const q = searchTerm.toLowerCase();
      const matchSearch =
        !q ||
        t.title?.toLowerCase().includes(q) ||
        t.senderName?.toLowerCase().includes(q) ||
        t.senderEmail?.toLowerCase().includes(q);

      return matchSource && matchStatus && matchSearch;
    });
  }, [tickets, searchTerm, statusFilter, sourceFilter]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Yêu cầu hỗ trợ
            </h1>
            <span className="rounded-lg bg-blue-50 dark:bg-blue-950/50 px-2.5 py-0.5 text-xs font-semibold text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-800">
              {tickets.length} yêu cầu
            </span>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Tiếp nhận và xử lý yêu cầu từ chủ trọ và người thuê
          </p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <input
            type="text"
            placeholder="Tìm theo tiêu đề, người gửi, email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full h-9 px-3 text-xs rounded-xl border border-slate-200 bg-white dark:border-neutral-800 dark:bg-neutral-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>

        <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1 dark:bg-neutral-800/60 border border-slate-200/60 dark:border-neutral-800">
          <button
            onClick={() => setSourceFilter("ALL")}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
              sourceFilter === "ALL"
                ? "bg-white text-slate-900 shadow-sm dark:bg-neutral-900 dark:text-white"
                : "text-slate-500 hover:text-slate-800 dark:text-neutral-400 dark:hover:text-neutral-200"
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            Tất cả
          </button>
          <button
            onClick={() => setSourceFilter("SYSTEM")}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
              sourceFilter === "SYSTEM"
                ? "bg-white text-slate-900 shadow-sm dark:bg-neutral-900 dark:text-white"
                : "text-slate-500 hover:text-slate-800 dark:text-neutral-400 dark:hover:text-neutral-200"
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            Hệ thống
          </button>
        </div>
      </div>

      {/* TABS TRẠNG THÁI */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = statusFilter === tab.id;
          const count = statusCounts[tab.id] || 0;

          return (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id)}
              className={`flex items-center gap-3 rounded-2xl border p-3.5 text-left transition-all cursor-pointer ${
                isActive
                  ? "border-neutral-300 bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-800 shadow-sm"
                  : "border-neutral-200 bg-white hover:border-neutral-400 dark:border-neutral-800 dark:bg-neutral-900/80"
              }`}
            >
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                  tab.id === "OPEN"
                    ? "bg-amber-100 text-amber-600"
                    : tab.id === "IN_PROGRESS"
                      ? "bg-blue-100 text-blue-600"
                      : tab.id === "RESOLVED"
                        ? "bg-emerald-100 text-emerald-600"
                        : "bg-slate-100 text-slate-500"
                }`}
              >
                <Icon className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p
                  className={`text-xs font-semibold ${isActive ? "text-blue-700" : "text-slate-500"}`}
                >
                  {tab.label}
                </p>
                <p className="text-lg font-bold text-slate-900 dark:text-white">
                  {count}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* LIST */}
      {filteredTickets.length > 0 ? (
        <div className="space-y-3">
          {filteredTickets.map((ticket) => {
            const statusCfg =
              STATUS_CONFIG[ticket.status] || STATUS_CONFIG.OPEN;
            const roleCfg =
              ROLE_CONFIG[ticket.senderRole] || ROLE_CONFIG.TENANT;

            return (
              <div
                key={ticket.id}
                className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm hover:shadow-md dark:border-neutral-800 dark:bg-neutral-900"
              >
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <Badge variant={statusCfg.variant} dot size="xs">
                    {statusCfg.label}
                  </Badge>
                </div>

                <h3 className="mb-1 text-sm font-bold text-slate-900 dark:text-white">
                  {ticket.title}
                </h3>
                <p className="line-clamp-2 text-xs leading-relaxed text-slate-500 dark:text-neutral-400">
                  {ticket.description}
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-3 text-[11px] text-slate-500 dark:text-neutral-400">
                  <span className="inline-flex items-center gap-1">
                    <User className="h-3 w-3" />
                    <span className="font-medium text-slate-700 dark:text-neutral-300">
                      {ticket.senderName}
                    </span>
                    <span
                      className={`ml-1 rounded-full px-1.5 py-0.5 text-[9px] font-bold ${roleCfg.cls}`}
                    >
                      {roleCfg.label}
                    </span>
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {new Date(ticket.createdAt).toLocaleString("vi-VN")}
                  </span>
                  {ticket.replyCount > 0 && (
                    <span className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400">
                      <MessageSquare className="h-3 w-3" />
                      {ticket.replyCount} phản hồi
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center p-12 text-center rounded-2xl bg-white dark:bg-neutral-900 border border-gray-100 dark:border-neutral-800">
          <Users className="w-12 h-12 text-gray-300 mb-3" />
          <h3 className="text-base font-bold text-gray-800 dark:text-gray-200">
            Không có yêu cầu nào
          </h3>
        </div>
      )}
    </div>
  );
}
