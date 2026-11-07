import { useState, useMemo, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  Clock,
  CheckCircle2,
  XCircle,
  Inbox,
  MessageSquare,
  User,
  Loader2,
  Layers,
  Headset,
  ChevronRight,
  Send,
  RefreshCw,
} from "lucide-react";
import Badge from "../ui/Badge";
import Modal from "../ui/Modal";
import AddButton from "../ui/Add_button";
import api from "../util/api";
import { useUser } from "../../context/UserContext";
import LandlordTicketDetail from "./LandlordTicketDetail";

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
    iconCls: "bg-slate-100 text-slate-500 dark:bg-neutral-800 dark:text-neutral-400",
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
};

const SOURCE_TABS = [
  { id: "ALL", label: "Tất cả", icon: Layers },
  { id: "TENANT", label: "Từ người thuê", icon: Inbox },
  { id: "SELF", label: "Tôi đã gửi", icon: Send },
];

// Dữ liệu mẫu để UI chạy được khi chưa kết nối BE
const MOCK_TICKETS = [
  {
    id: "demo-1",
    title: "Rò rỉ nước ở nhà vệ sinh",
    description:
      "Đường ống dưới lavabo phòng P.101 bị rò rỉ, nước chảy ra sàn mỗi khi sử dụng. Mong chủ trọ kiểm tra và sửa giúp.",
    status: "OPEN",
    createdBy: "tenant-1",
    senderName: "Nguyễn Văn Mười",
    senderEmail: "muoi.nguyen@student.ctu.edu.vn",
    senderRole: "TENANT",
    createdAt: "2026-11-06T08:15:00.000Z",
    updatedAt: "2026-11-06T08:15:00.000Z",
    replyCount: 0,
    assigneeName: "Trần Thị Lan",
    assigneeEmail: "landlord@trohub.vn",
  },
  {
    id: "demo-2",
    title: "Mất điện đột ngột khu vực phòng P.201",
    description:
      "Từ tối qua khu vực phòng P.201 bị mất điện, trong khi các phòng khác vẫn có điện bình thường. Nhờ chủ trọ kiểm tra aptomat.",
    status: "IN_PROGRESS",
    createdBy: "tenant-2",
    senderName: "Lâm Văn Hùng",
    senderEmail: "hung.lam@student.ctu.edu.vn",
    senderRole: "TENANT",
    createdAt: "2026-11-05T14:40:00.000Z",
    updatedAt: "2026-11-06T09:00:00.000Z",
    replyCount: 2,
    assigneeName: "Trần Thị Lan",
    assigneeEmail: "landlord@trohub.vn",
  },
  {
    id: "demo-3",
    title: "Yêu cầu thay bóng đèn hành lang",
    description:
      "Bóng đèn hành lang tầng 1 bị hỏng, buổi tối đi lại khá tối. Nhờ chủ trọ thay bóng mới giúp.",
    status: "RESOLVED",
    createdBy: "tenant-3",
    senderName: "Nguyễn Kiều Anh",
    senderEmail: "anh.nguyen@student.ctu.edu.vn",
    senderRole: "TENANT",
    createdAt: "2026-11-03T10:20:00.000Z",
    updatedAt: "2026-11-04T16:30:00.000Z",
    replyCount: 3,
    assigneeName: "Trần Thị Lan",
    assigneeEmail: "landlord@trohub.vn",
  },
  {
    id: "demo-4",
    title: "Không đăng nhập được vào hệ thống",
    description:
      "Tôi đã đổi mật khẩu nhưng khi đăng nhập lại thì báo sai mật khẩu. Nhờ Ban quản trị hỗ trợ khôi phục tài khoản.",
    status: "CLOSED",
    createdBy: "self",
    senderName: "Trần Thị Lan",
    senderEmail: "landlord@trohub.vn",
    senderRole: "LANDLORD",
    createdAt: "2026-11-02T07:05:00.000Z",
    updatedAt: "2026-11-02T11:45:00.000Z",
    replyCount: 1,
    assigneeName: "Ban Quản Trị",
    assigneeEmail: "support@trohub.vn",
  },
  {
    id: "demo-5",
    title: "Phòng bên cạnh hát karaoke sau 23h",
    description:
      "Phòng P.302 thường xuyên hát karaoke sau 23h, ảnh hưởng đến việc nghỉ ngơi của các phòng xung quanh. Mong chủ trọ nhắc nhở.",
    status: "OPEN",
    createdBy: "tenant-4",
    senderName: "Phạm Thu Hằng",
    senderEmail: "hang.pham@student.ctu.edu.vn",
    senderRole: "TENANT",
    createdAt: "2026-11-06T16:50:00.000Z",
    updatedAt: "2026-11-06T16:50:00.000Z",
    replyCount: 0,
    assigneeName: "Trần Thị Lan",
    assigneeEmail: "landlord@trohub.vn",
  },
];

const isOwnTicketOf = (ticket, userId) =>
  ticket?.createdBy === "self" ||
  String(ticket?.createdBy) === String(userId);

const getSenderNameOf = (ticket, userId, userName) =>
  ticket?.senderName ||
  (isOwnTicketOf(ticket, userId) ? userName || "Bạn" : "Người thuê");

const getSenderRoleOf = (ticket, userId) =>
  ticket?.senderRole || (isOwnTicketOf(ticket, userId) ? "LANDLORD" : "TENANT");

/**
 * Trang danh sách yêu cầu hỗ trợ dành cho CHỦ TRỌ.
 * Khác bản Admin:
 * - Gọi /api/ticket (BE tự giới hạn ticket thuộc dãy trọ của chủ trọ).
 * - Bộ lọc nguồn: Tất cả / Từ người thuê / Tôi đã gửi (thay cho "Hệ thống").
 * - Có thể tạo yêu cầu gửi lên Ban quản trị.
 */
export default function LandlordTickets() {
  const { id: routeTicketId } = useParams();
  const navigate = useNavigate();
  const { user } = useUser();

  const [tickets, setTickets] = useState([]);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  // true = đang dùng dữ liệu mẫu (chưa kết nối được BE)
  const [isDemo, setIsDemo] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("OPEN");
  const [sourceFilter, setSourceFilter] = useState("ALL");

  // Modal tạo yêu cầu mới
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState({ title: "", description: "" });
  const [isCreating, setIsCreating] = useState(false);
  const [createError, setCreateError] = useState("");

  const getSenderName = (ticket) =>
    getSenderNameOf(ticket, user?.id, user?.name);

  const getSenderRole = (ticket) => getSenderRoleOf(ticket, user?.id);

  const fetchTickets = async () => {
    setLoading(true);
    try {
      const data = await api.get("/api/ticket");
      setTickets(Array.isArray(data) ? data : []);
      setIsDemo(false);
    } catch (err) {
      // BE chưa chạy -> dùng dữ liệu mẫu để xem UI
      console.warn("Không tải được tickets, dùng dữ liệu mẫu:", err.message);
      setTickets(MOCK_TICKETS);
      setIsDemo(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react/set-state-in-effect
    fetchTickets();
  }, []);

  // Đồng bộ URL route params với selectedTicket
  useEffect(() => {
    if (routeTicketId) {
      if (tickets.length > 0) {
        const found = tickets.find(
          (t) => String(t.id) === String(routeTicketId),
        );
        if (found) {
          // eslint-disable-next-line react/set-state-in-effect
          setSelectedTicket(found);
        } else if (!loading) {
          if (isDemo) {
            navigate("/tickets");
          } else {
            api
              .get(`/api/ticket/${routeTicketId}`)
              .then((data) => setSelectedTicket(data))
              .catch((err) => {
                console.error("Không tìm thấy ticket:", err);
                navigate("/tickets");
              });
          }
        }
      } else if (!loading) {
        if (isDemo) {
          navigate("/tickets");
        } else {
          api
            .get(`/api/ticket/${routeTicketId}`)
            .then((data) => setSelectedTicket(data))
            .catch((err) => {
              console.error("Không tìm thấy ticket:", err);
              navigate("/tickets");
            });
        }
      }
    } else {
      setSelectedTicket(null);
    }
  }, [routeTicketId, tickets, loading, navigate, isDemo]);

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
    navigate("/tickets");
  };

  // Đếm số lượng theo từng tab (tôn trọng bộ lọc nguồn)
  const statusCounts = useMemo(() => {
    const c = { OPEN: 0, IN_PROGRESS: 0, RESOLVED: 0, CLOSED: 0 };

    tickets.forEach((t) => {
      const matchSource =
        sourceFilter === "ALL" ||
        (sourceFilter === "TENANT" && !isOwnTicketOf(t, user?.id)) ||
        (sourceFilter === "SELF" && isOwnTicketOf(t, user?.id));

      if (matchSource) {
        c[t.status] = (c[t.status] || 0) + 1;
      }
    });

    return c;
  }, [tickets, sourceFilter, user?.id]);

  const sourceCounts = useMemo(
    () => ({
      ALL: tickets.length,
      TENANT: tickets.filter((t) => !isOwnTicketOf(t, user?.id)).length,
      SELF: tickets.filter((t) => isOwnTicketOf(t, user?.id)).length,
    }),
    [tickets, user?.id],
  );

  // Lọc tổng hợp
  const filteredTickets = useMemo(() => {
    return tickets.filter((t) => {
      const matchSource =
        sourceFilter === "ALL" ||
        (sourceFilter === "TENANT" && !isOwnTicketOf(t, user?.id)) ||
        (sourceFilter === "SELF" && isOwnTicketOf(t, user?.id));

      const matchStatus = t.status === statusFilter;

      const q = searchTerm.toLowerCase().trim();
      const senderName = getSenderNameOf(t, user?.id, user?.name);
      const matchSearch =
        !q ||
        t.title?.toLowerCase().includes(q) ||
        t.description?.toLowerCase().includes(q) ||
        senderName?.toLowerCase().includes(q);

      return matchSource && matchStatus && matchSearch;
    });
  }, [tickets, searchTerm, statusFilter, sourceFilter, user?.id, user?.name]);

  // Tạo yêu cầu mới gửi Ban quản trị
  const handleCreateTicket = async () => {
    const title = createForm.title.trim();
    if (!title) {
      setCreateError("Vui lòng nhập tiêu đề yêu cầu.");
      return;
    }

    setIsCreating(true);
    setCreateError("");
    try {
      let created;

      if (isDemo) {
        // Chế độ UI-only: tạo ticket ngay trên FE
        const now = new Date().toISOString();
        created = {
          id: `demo-${Date.now()}`,
          title,
          description: createForm.description.trim() || "",
          status: "OPEN",
          createdBy: "self",
          senderName: user?.name || "Chủ trọ",
          senderEmail: user?.email || "landlord@trohub.vn",
          senderRole: "LANDLORD",
          createdAt: now,
          updatedAt: now,
          replyCount: 0,
          assigneeName: "Ban Quản Trị",
          assigneeEmail: "support@trohub.vn",
        };
      } else {
        created = await api.post("/api/ticket", {
          title,
          description: createForm.description.trim() || null,
        });
      }

      setTickets((prev) => [created, ...prev]);
      setCreateForm({ title: "", description: "" });
      setIsCreateOpen(false);
      setSourceFilter("SELF");
      navigate(`/tickets/${created.id}`);
    } catch (err) {
      console.error("Lỗi tạo yêu cầu:", err);
      setCreateError(err.message || "Tạo yêu cầu thất bại. Vui lòng thử lại.");
    } finally {
      setIsCreating(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
      </div>
    );
  }

  if (selectedTicket) {
    return (
      <LandlordTicketDetail
        ticket={selectedTicket}
        isDemo={isDemo}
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
            Tiếp nhận và xử lý sự cố, phản hồi từ người thuê trong dãy trọ của bạn
          </p>
        </div>

        <AddButton onClick={() => setIsCreateOpen(true)}>
          Gửi yêu cầu
        </AddButton>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {/* TÌM KIẾM */}
        <div className="relative w-full sm:w-80">
          <input
            type="text"
            placeholder="Tìm theo tiêu đề, nội dung, người gửi..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full h-9 px-3 text-xs rounded-xl border border-slate-200 bg-white dark:border-neutral-800 dark:bg-neutral-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>

        {/* BỘ LỌC NGUỒN */}
        <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1 dark:bg-neutral-800/60 border border-slate-200/60 dark:border-neutral-800">
          {SOURCE_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = sourceFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSourceFilter(tab.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                  isActive
                    ? "bg-white text-slate-900 shadow-sm dark:bg-neutral-900 dark:text-white"
                    : "text-slate-500 hover:text-slate-800 dark:text-neutral-400 dark:hover:text-neutral-200"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                    isActive
                      ? "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-400"
                      : "bg-slate-200 text-slate-600 dark:bg-neutral-700 dark:text-neutral-300"
                  }`}
                >
                  {sourceCounts[tab.id]}
                </span>
              </button>
            );
          })}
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
              type="button"
              onClick={() => setStatusFilter(tab.id)}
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
                  className={`text-xs font-semibold ${
                    isActive
                      ? "text-blue-600 dark:text-blue-400"
                      : "text-slate-500 dark:text-neutral-400"
                  }`}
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
      {isDemo && (
        <div className="flex flex-col gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-700 sm:flex-row sm:items-center sm:justify-between dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-400">
          <span className="inline-flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            Chưa kết nối được máy chủ — đang hiển thị dữ liệu mẫu để xem UI.
          </span>
          <button
            type="button"
            onClick={fetchTickets}
            className="inline-flex w-fit items-center gap-1.5 rounded-lg border border-amber-300 bg-white px-3 py-1.5 font-semibold text-amber-700 transition hover:bg-amber-100 dark:border-amber-800 dark:bg-neutral-900 dark:text-amber-400 dark:hover:bg-neutral-800"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Kết nối lại
          </button>
        </div>
      )}

      {filteredTickets.length > 0 ? (
        <div className="space-y-3">
          {filteredTickets.map((ticket) => {
            const statusCfg =
              STATUS_CONFIG[ticket.status] || STATUS_CONFIG.OPEN;
            const senderRole = getSenderRole(ticket);
            const roleCfg = ROLE_CONFIG[senderRole] || ROLE_CONFIG.TENANT;

            return (
              <div
                key={ticket.id}
                onClick={() => {
                  setSelectedTicket(ticket);
                  navigate(`/tickets/${ticket.id}`);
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
                      {getSenderName(ticket)}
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
          <Headset className="w-12 h-12 text-gray-300 mb-3 dark:text-neutral-600" />
          <h3 className="text-base font-bold text-gray-800 dark:text-gray-200">
            Không có yêu cầu nào
          </h3>
          <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">
            Thử đổi tab trạng thái, bộ lọc nguồn hoặc từ khóa tìm kiếm
          </p>
        </div>
      )}

      {/* MODAL TẠO YÊU CẦU */}
      <Modal
        isOpen={isCreateOpen}
        onClose={() => {
          if (isCreating) return;
          setIsCreateOpen(false);
          setCreateError("");
        }}
        title="Gửi yêu cầu hỗ trợ"
        description="Yêu cầu của bạn sẽ được gửi tới Ban quản trị Trọ Hub"
        maxWidth="max-w-lg"
        footer={
          <>
            <button
              type="button"
              onClick={() => {
                setIsCreateOpen(false);
                setCreateError("");
              }}
              disabled={isCreating}
              className="rounded-xl px-4 py-2 text-xs font-semibold text-gray-600 transition hover:bg-gray-100 disabled:opacity-50 dark:text-gray-400 dark:hover:bg-gray-800"
            >
              Hủy
            </button>
            <button
              type="button"
              onClick={handleCreateTicket}
              disabled={isCreating}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-md shadow-blue-500/20 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isCreating ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              Gửi yêu cầu
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-gray-700 dark:text-gray-300">
              Tiêu đề <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={createForm.title}
              onChange={(e) =>
                setCreateForm((prev) => ({ ...prev, title: e.target.value }))
              }
              placeholder="VD: Không đăng nhập được vào hệ thống"
              className="w-full rounded-xl border border-gray-200 bg-gray-50/50 px-3 py-2 text-sm text-gray-700 outline-none transition focus:border-blue-500 focus:bg-white dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 dark:focus:bg-gray-900"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-gray-700 dark:text-gray-300">
              Nội dung chi tiết
            </label>
            <textarea
              rows={4}
              value={createForm.description}
              onChange={(e) =>
                setCreateForm((prev) => ({
                  ...prev,
                  description: e.target.value,
                }))
              }
              placeholder="Mô tả chi tiết vấn đề bạn gặp phải..."
              className="w-full resize-none rounded-xl border border-gray-200 bg-gray-50/50 px-3 py-2 text-sm text-gray-700 outline-none transition focus:border-blue-500 focus:bg-white dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 dark:focus:bg-gray-900"
            />
          </div>

          {createError && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-400">
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>{createError}</span>
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
}
