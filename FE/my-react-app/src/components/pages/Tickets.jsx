import { useState, useMemo, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  Clock,
  CheckCircle2,
  XCircle,
  Users,
  MessageSquare,
  User,
  Loader2,
  ShieldCheck,
  Layers,
  ChevronRight,
} from "lucide-react";
import Badge from "../ui/Badge";
import api from "../util/api";
import TicketDetail from "./TicketDetail";

const TABS = [
  {
    id: "OPEN",
    label: "Chờ tiếp nhận",
    icon: AlertCircle,
    iconCls:
      "bg-amber-100 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400",
  },
  {
    id: "IN_PROGRESS",
    label: "Đang xử lý",
    icon: Clock,
    iconCls: "bg-blue-100 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400",
  },
  {
    id: "RESOLVED",
    label: "Đã giải quyết",
    icon: CheckCircle2,
    iconCls:
      "bg-emerald-100 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400",
  },
  {
    id: "CLOSED",
    label: "Đã đóng",
    icon: XCircle,
    iconCls:
      "bg-slate-100 text-slate-500 dark:bg-neutral-800 dark:text-neutral-400",
  },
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
    cls: "bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300",
  },
  TENANT: {
    label: "Người thuê",
    cls: "bg-purple-50 text-purple-700 dark:bg-purple-500/15 dark:text-purple-300",
  },
  SUPER_ADMIN: {
    label: "Hệ thống",
    cls: "bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300",
  },
};

export default function Tickets() {
  const { id: routeTicketId } = useParams();
  const navigate = useNavigate();

  const [tickets, setTickets] = useState([]);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [loading, setLoading] = useState(true);

  // ==========================================
  // 🎯 3 STATE QUYẾT ĐỊNH BỘ LỌC (FILTER)
  // ==========================================
  const [searchTerm, setSearchTerm] = useState(""); // Tìm theo chữ
  const [statusFilter, setStatusFilter] = useState("OPEN"); // Lọc theo Tab trạng thái
  const [sourceFilter, setSourceFilter] = useState("ALL"); // Lọc theo Nguồn (All / Hệ thống)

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

  // Đồng bộ URL route params với selectedTicket
  useEffect(() => {
    if (routeTicketId) {
      // Nếu có ID trên URL
      if (tickets.length > 0) {
        const found = tickets.find(
          (t) => String(t.id) === String(routeTicketId),
        );
        if (found) {
          setSelectedTicket(found);
        } else {
          // Nếu không tìm thấy trong list (VD: đang bị filter ẩn đi), gọi API lấy riêng
          api
            .get(`/api/ticket/${routeTicketId}`)
            .then((data) => setSelectedTicket(data))
            .catch((err) => {
              console.error("Không tìm thấy ticket:", err);
              navigate("/admin/tickets"); // F5 mà vé bị xóa thì đá về trang chủ
            });
        }
      } else if (!loading) {
        // Nếu list rỗng (do F5 trực tiếp vào URL), vẫn phải gọi API để hiển thị
        api
          .get(`/api/ticket/${routeTicketId}`)
          .then((data) => setSelectedTicket(data))
          .catch((err) => {
            console.error("Không tìm thấy ticket:", err);
            navigate("/admin/tickets");
          });
      }
    } else {
      // Không có ID trên URL thì đóng chi tiết
      setSelectedTicket(null);
    }
  }, [routeTicketId, tickets, loading, navigate]);

  const handleTicketUpdated = (updated) => {
    setSelectedTicket((prev) => (prev ? { ...prev, ...updated } : prev));
    setTickets((prev) =>
      prev.map((t) =>
        String(t.id) === String(updated.id) ? { ...t, ...updated } : t,
      ),
    );

    // 👈 Tự động chuyển tab nếu trạng thái thay đổi (VD: Đang xem OPEN mà Admin reply -> Chuyển IN_PROGRESS)
    if (updated.status && updated.status !== statusFilter) {
      setStatusFilter(updated.status);
    }
  };

  const handleBack = () => {
    setSelectedTicket(null);
    navigate("/admin/tickets");
  };

  // ==========================================
  // 🎯 HÀM 1: ĐẾM SỐ LƯỢNG TRÊN CÁC TAB (COUNTS)
  // ==========================================
  const statusCounts = useMemo(() => {
    // Khởi tạo object đếm, mặc định = 0
    const c = { OPEN: 0, IN_PROGRESS: 0, RESOLVED: 0, CLOSED: 0 };

    // Duyệt qua toàn bộ danh sách gốc (tickets)
    tickets.forEach((t) => {
      // BƯỚC 1: Lọc theo Nguồn (Nếu đang xem "Hệ thống" thì bỏ qua vé của Chủ trọ/Người thuê)
      const matchSource =
        sourceFilter === "ALL" || t.senderRole === "SUPER_ADMIN";

      // BƯỚC 2: Nếu thỏa mãn Nguồn thì mới đếm
      if (matchSource) {
        c[t.status] = (c[t.status] || 0) + 1;
      }
    });

    return c;
  }, [tickets, sourceFilter]); // Chạy lại khi data đổi hoặc đổi bộ lọc Nguồn

  // ==========================================
  // 🎯 HÀM 2: LỌC TỔNG HỢP (HIỂN THỊ LÊN UI)
  // ==========================================
  const filteredTickets = useMemo(() => {
    // Duyệt qua toàn bộ danh sách gốc (tickets)
    return tickets.filter((t) => {
      // ĐIỀU KIỆN 1: Kiểm tra xem vé này có đúng Nguồn không?
      // (Nếu chọn "ALL" thì vé nào cũng đúng. Nếu chọn "SYSTEM" thì phải là SUPER_ADMIN)
      const matchSource =
        sourceFilter === "ALL" || t.senderRole === "SUPER_ADMIN";

      // ĐIỀU KIỆN 2: Kiểm tra xem vé này có đúng Tab Trạng thái không?
      // (Phải khớp chính xác chữ OPEN, IN_PROGRESS...)
      const matchStatus = t.status === statusFilter;

      // ĐIỀU KIỆN 3: Kiểm tra xem vé này có chứa từ khóa tìm kiếm không?
      const q = searchTerm.toLowerCase(); // Đưa từ khóa về chữ thường
      const matchSearch =
        !q || // Nếu không gõ gì (q rỗng) thì coi như Đúng
        t.title?.toLowerCase().includes(q) || // Hoặc tiêu đề có chứa từ khóa
        t.senderName?.toLowerCase().includes(q) || // Hoặc tên người gửi có chứa
        t.senderEmail?.toLowerCase().includes(q); // Hoặc email người gửi có chứa

      // TỔNG HỢP: Phải ĐÚNG CẢ 3 ĐIỀU KIỆN thì vé mới được giữ lại hiển thị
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

  if (selectedTicket) {
    return (
      <TicketDetail
        ticket={selectedTicket}
        onBack={handleBack}
        onTicketUpdated={handleTicketUpdated}
      />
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
        {/* GÕ TÌM KIẾM */}
        <div className="relative w-full sm:w-80">
          <input
            type="text"
            placeholder="Tìm theo tiêu đề, người gửi, email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full h-9 px-3 text-xs rounded-xl border border-slate-200 bg-white dark:border-neutral-800 dark:bg-neutral-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>

        {/* BỘ LỌC NGUỒN (ALL / SYSTEM) */}
        <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1 dark:bg-neutral-800/60 border border-slate-200/60 dark:border-neutral-800">
          <button
            onClick={() => setSourceFilter("ALL")}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
              sourceFilter === "ALL"
                ? "bg-white text-slate-900 shadow-sm dark:bg-neutral-900 dark:text-white"
                : "text-slate-500 hover:text-slate-800 dark:text-neutral-400 dark:hover:text-neutral-200"
            }`}
          >
            <Layers className="w-3.5 h-3.5" /> Tất cả
          </button>
          <button
            onClick={() => setSourceFilter("SYSTEM")}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
              sourceFilter === "SYSTEM"
                ? "bg-white text-slate-900 shadow-sm dark:bg-neutral-900 dark:text-white"
                : "text-slate-500 hover:text-slate-800 dark:text-neutral-400 dark:hover:text-neutral-200"
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" /> Hệ thống
          </button>
        </div>
      </div>

      {/* TABS TRẠNG THÁI (Bấm vào đây để đổi statusFilter) */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = statusFilter === tab.id;
          const count = statusCounts[tab.id] || 0;

          return (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id)} // 👈 CLICK ĐỔI STATE
              className={`flex items-center gap-3 rounded-2xl border p-3.5 text-left transition-all cursor-pointer ${
                isActive
                  ? "border-neutral-300 bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-800 shadow-sm"
                  : "border-neutral-200 bg-white hover:border-neutral-400 dark:border-neutral-800 dark:bg-neutral-900/80"
              }`}
            >
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${tab.iconCls}`}
              >
                <Icon className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p
                  className={`text-xs font-semibold ${isActive ? "text-blue-600 dark:text-blue-400" : "text-slate-500 dark:text-neutral-400"}`}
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

      {/* LIST (Render cái mảng đã được LỌC) */}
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
                onClick={() => {
                  setSelectedTicket(ticket);
                  navigate(`/admin/tickets/${ticket.id}`);
                }}
                className="group relative cursor-pointer rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md dark:border-neutral-800 dark:bg-neutral-900 dark:hover:border-blue-500/30"
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <Badge variant={statusCfg.variant} dot size="xs">
                    {statusCfg.label}
                  </Badge>
                  <div className="flex items-center gap-1 text-[11px] font-medium text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                    <span>Xem & phản hồi</span>
                    <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </div>
                </div>

                <h3 className="mb-1 text-sm font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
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
                    <span className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400 font-medium">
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
