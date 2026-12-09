import { useMemo, useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  Clock,
  CheckCircle2,
  XCircle,
  Inbox,
  Layers,
  Send,
} from "lucide-react";
import AddButton from "../ui/Add_button";
import api from "../util/api";
import { uploadImages } from "../util/upload";
import { useUser } from "../../context/UserContext";
import LandlordTicketDetail from "./LandlordTicketDetail";
import TicketFilterBar from "../ui/ticket/TicketFilterBar";
import TicketStatusTabs from "../ui/ticket/TicketStatusTabs";
import TicketCard from "../ui/ticket/TicketCard";
import TicketEmptyState from "../ui/ticket/TicketEmptyState";
import TicketDemoBanner from "../ui/ticket/TicketDemoBanner";
import TicketCreateModal from "../ui/ticket/TicketCreateModal";
import TicketLoading from "../ui/ticket/TicketLoading";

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

const ROLE_CONFIG = {
  LANDLORD: {
    label: "Chủ trọ",
    cls: "bg-[#61afef]/10 text-[#61afef] dark:bg-[#61afef]/15",
  },
  TENANT: {
    label: "Người thuê",
    cls: "bg-[#c678dd]/10 text-[#c678dd] dark:bg-[#c678dd]/15",
  },
};

const SOURCE_TABS = [
  { id: "ALL", label: "Tất cả", icon: Layers },
  { id: "TENANT", label: "Từ người thuê", icon: Inbox },
  { id: "SELF", label: "Tôi đã gửi", icon: Send },
];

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

export default function LandlordTickets() {
  const { id: routeTicketId } = useParams();
  const navigate = useNavigate();
  const { user } = useUser();

  const [tickets, setTickets] = useState([]);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isDemo, setIsDemo] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("OPEN");
  const [sourceFilter, setSourceFilter] = useState("ALL");

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState({ title: "", description: "" });
  const [createFiles, setCreateFiles] = useState([]);
  const [isCreating, setIsCreating] = useState(false);
  const [createError, setCreateError] = useState("");

  const getSenderName = (ticket) =>
    getSenderNameOf(ticket, user?.id, user?.name);

  const getSenderRole = (ticket) => getSenderRoleOf(ticket, user?.id);

  const fetchTickets = async () => {
    setLoading(true);
    try {
      const data = await api.get("/api/ticket/landlord/me");
      setTickets(Array.isArray(data) ? data : []);
      setIsDemo(false);
    } catch (err) {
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
          images: [],
          assigneeName: "Ban Quản Trị",
          assigneeEmail: "support@trohub.vn",
        };
      } else {
        const imageUrls =
          createFiles.length > 0 ? await uploadImages(createFiles) : [];

        created = await api.post("/api/ticket", {
          title,
          description: createForm.description.trim() || null,
        });

        if (imageUrls.length > 0) {
          await api.post(`/api/ticket/${created.id}/images`, { imageUrls });
          created.images = imageUrls;
        }
      }

      setTickets((prev) => [created, ...prev]);
      setCreateForm({ title: "", description: "" });
      setCreateFiles([]);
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

  const handleCloseCreate = () => {
    if (isCreating) return;
    setIsCreateOpen(false);
    setCreateError("");
  };

  const handleOpenTicket = (ticket) => {
    setSelectedTicket(ticket);
    navigate(`/tickets/${ticket.id}`);
  };

  if (loading) {
    return <TicketLoading />;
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
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Yêu cầu hỗ trợ
            </h1>
            <span className="rounded-md bg-[#61afef]/10 px-2.5 py-0.5 text-xs font-semibold text-[#2b6cb0] border border-[#61afef]/30 dark:text-[#61afef]">
              {tickets.length} yêu cầu
            </span>
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
            Tiếp nhận và xử lý sự cố, phản hồi từ người thuê trong dãy trọ của bạn
          </p>
        </div>

        <AddButton onClick={() => setIsCreateOpen(true)}>
          Gửi yêu cầu
        </AddButton>
      </div>

      <TicketFilterBar
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        sourceTabs={SOURCE_TABS}
        sourceFilter={sourceFilter}
        onSourceChange={setSourceFilter}
        sourceCounts={sourceCounts}
      />

      <TicketStatusTabs
        tabs={TABS}
        statusFilter={statusFilter}
        onStatusChange={setStatusFilter}
        statusCounts={statusCounts}
      />

      {isDemo && <TicketDemoBanner onRetry={fetchTickets} />}

      {filteredTickets.length > 0 ? (
        <div className="space-y-3">
          {filteredTickets.map((ticket) => (
            <TicketCard
              key={ticket.id}
              ticket={ticket}
              statusConfig={STATUS_CONFIG[ticket.status] || STATUS_CONFIG.OPEN}
              roleConfig={
                ROLE_CONFIG[getSenderRole(ticket)] || ROLE_CONFIG.TENANT
              }
              senderName={getSenderName(ticket)}
              onOpen={handleOpenTicket}
            />
          ))}
        </div>
      ) : (
        <TicketEmptyState />
      )}

      <TicketCreateModal
        isOpen={isCreateOpen}
        onClose={handleCloseCreate}
        form={createForm}
        setForm={setCreateForm}
        files={createFiles}
        onFilesChange={setCreateFiles}
        isCreating={isCreating}
        error={createError}
        onSubmit={handleCreateTicket}
      />
    </div>
  );
}
