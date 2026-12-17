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
import TicketImageStrip from "../ui/ticket/TicketImageStrip";

const TABS = [
  {
    id: "OPEN",
    label: "Chờ tiếp nhận",
    icon: AlertCircle,
    iconCls: "text-[#9a6700] dark:text-[#e5c07b]",
  },
  {
    id: "IN_PROGRESS",
    label: "Đang xử lý",
    icon: Clock,
    iconCls: "text-[#2b6cb0] dark:text-[#61afef]",
  },
  {
    id: "RESOLVED",
    label: "Đã giải quyết",
    icon: CheckCircle2,
    iconCls: "text-[#2f7d32] dark:text-[#98c379]",
  },
  {
    id: "CLOSED",
    label: "Đã đóng",
    icon: XCircle,
    iconCls: "text-slate-500 dark:text-neutral-400",
  },
];

const STATUS_CONFIG = {
  OPEN: { label: "Chờ tiếp nhận", variant: "warning" },
  IN_PROGRESS: { label: "Đang xử lý", variant: "info" },
  RESOLVED: { label: "Đã giải quyết", variant: "success" },
  CLOSED: { label: "Đã đóng", variant: "neutral" },
};

// Ticket "Hệ thống": do chủ trọ gửi lên và đang giao cho admin (SUPER_ADMIN) xử lý
const isSystemTicket = (t) =>
  t.senderRole === "LANDLORD" && t.assigneeRole === "SUPER_ADMIN";

const ROLE_CONFIG = {
  LANDLORD: {
    label: "Chủ trọ",
    cls: "bg-[#61afef]/10 text-[#61afef] dark:bg-[#61afef]/15",
  },
  TENANT: {
    label: "Người thuê",
    cls: "bg-[#c678dd]/10 text-[#c678dd] dark:bg-[#c678dd]/15",
  },
  SUPER_ADMIN: {
    label: "Hệ thống",
    cls: "bg-[#e06c75]/10 text-[#e06c75] dark:bg-[#e06c75]/15",
  },
};

export default function Tickets() {
  const { id: routeTicketId } = useParams();
  const navigate = useNavigate();

  const [tickets, setTickets] = useState([]);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [loading, setLoading] = useState(true);

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("OPEN");
  const [sourceFilter, setSourceFilter] = useState("SYSTEM");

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

  useEffect(() => {
    if (routeTicketId) {
      if (tickets.length > 0) {
        const found = tickets.find(
          (t) => String(t.id) === String(routeTicketId),
        );
        if (found) {
          setSelectedTicket(found);
        } else {
          api
            .get(`/api/ticket/${routeTicketId}`)
            .then((data) => setSelectedTicket(data))
            .catch((err) => {
              console.error("Không tìm thấy ticket:", err);
              navigate("/admin/tickets");
            });
        }
      } else if (!loading) {
        api
          .get(`/api/ticket/${routeTicketId}`)
          .then((data) => setSelectedTicket(data))
          .catch((err) => {
            console.error("Không tìm thấy ticket:", err);
            navigate("/admin/tickets");
          });
      }
    } else {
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

    if (updated.status && updated.status !== statusFilter) {
      setStatusFilter(updated.status);
    }
  };

  const handleBack = () => {
    setSelectedTicket(null);
    navigate("/admin/tickets");
  };

  const statusCounts = useMemo(() => {
    const c = { OPEN: 0, IN_PROGRESS: 0, RESOLVED: 0, CLOSED: 0 };

    tickets.forEach((t) => {
      const matchSource = sourceFilter === "ALL" || isSystemTicket(t);

      if (matchSource) {
        c[t.status] = (c[t.status] || 0) + 1;
      }
    });

    return c;
  }, [tickets, sourceFilter]);

  const filteredTickets = useMemo(() => {
    return tickets.filter((t) => {
      const matchSource = sourceFilter === "ALL" || isSystemTicket(t);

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
        <Loader2 className="w-8 h-8 animate-spin text-[#61afef]" />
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
      
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Yêu cầu hỗ trợ
            </h1>
            <span className="rounded bg-[#61afef]/10 px-2.5 py-0.5 text-xs font-semibold text-[#2b6cb0] border border-[#61afef]/30 dark:text-[#61afef]">
              {tickets.length} yêu cầu
            </span>
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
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
            className="w-full h-9 px-3 text-xs rounded-md border border-slate-200 bg-white dark:border-neutral-800 dark:bg-neutral-900 focus:outline-none focus:ring-2 focus:ring-[#61afef]/20"
          />
        </div>

        
        <div className="flex items-center gap-1 rounded-md bg-slate-100 p-1 dark:bg-neutral-800/60 border border-slate-200/60 dark:border-neutral-800">
          <button
            onClick={() => setSourceFilter("ALL")}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded transition-all ${
              sourceFilter === "ALL"
                ? "bg-white text-slate-900 shadow-sm dark:bg-neutral-900 dark:text-white"
                : "text-slate-600 hover:text-slate-800 dark:text-neutral-400 dark:hover:text-neutral-200"
            }`}
          >
            <Layers className="w-3.5 h-3.5" /> Tất cả
          </button>
          <button
            onClick={() => setSourceFilter("SYSTEM")}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded transition-all ${
              sourceFilter === "SYSTEM"
                ? "bg-white text-slate-900 shadow-sm dark:bg-neutral-900 dark:text-white"
                : "text-slate-600 hover:text-slate-800 dark:text-neutral-400 dark:hover:text-neutral-200"
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" /> Hệ thống
          </button>
        </div>
      </div>

      
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = statusFilter === tab.id;
          const count = statusCounts[tab.id] || 0;

          return (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id)}
              className={`flex items-center gap-2.5 rounded-md border p-3 text-left transition-all cursor-pointer ${
                isActive
                  ? "border-neutral-300 bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-800 shadow-sm"
                  : "border-neutral-200 bg-white hover:border-neutral-400 dark:border-neutral-800 dark:bg-neutral-900/80"
              }`}
            >
              <Icon
                className={`h-5 w-5 shrink-0 ${tab.iconCls}`}
                strokeWidth={1.6}
              />
              <div className="min-w-0">
                <p
                  className={`text-xs font-semibold ${isActive ? "text-[#2b6cb0] dark:text-[#61afef]" : "text-slate-600 dark:text-neutral-400"}`}
                >
                  {tab.label}
                </p>
                <p className="text-base font-bold text-slate-900 dark:text-white">
                  {count}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      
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
                className="group relative cursor-pointer rounded-md border border-slate-100 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#61afef]/30 hover:shadow-md dark:border-neutral-800 dark:bg-neutral-900"
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <Badge variant={statusCfg.variant} dot size="xs">
                    {statusCfg.label}
                  </Badge>
                  <div className="flex items-center gap-1 text-[11px] font-medium text-slate-600 dark:text-slate-400 group-hover:text-[#61afef] transition-colors">
                    <span>Xem & phản hồi</span>
                    <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </div>
                </div>

                <h3 className="mb-1 text-sm font-bold text-slate-900 dark:text-white group-hover:text-[#61afef] transition-colors">
                  {ticket.title}
                </h3>
                <p className="line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-neutral-400">
                  {ticket.description}
                </p>

                <TicketImageStrip images={ticket.images} />

                <div className="mt-3 flex flex-wrap items-center gap-3 text-[11px] text-slate-600 dark:text-neutral-400">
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
                    <span className="inline-flex items-center gap-1 text-[#61afef] font-medium">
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
        <div className="flex flex-col items-center justify-center p-12 text-center rounded-md bg-white dark:bg-neutral-900 border border-gray-100 dark:border-neutral-800">
          <Users className="w-12 h-12 text-gray-600 dark:text-gray-300 mb-3" />
          <h3 className="text-base font-bold text-gray-800 dark:text-gray-200">
            Không có yêu cầu nào
          </h3>
        </div>
      )}
    </div>
  );
}
