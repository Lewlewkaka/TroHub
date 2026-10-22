import { useState, useMemo } from "react";
import { AlertCircle, Clock, CheckCircle2, XCircle, Users, MessageSquare, User } from "lucide-react";
import Badge from "../ui/Badge";

const TABS = [
  { id: "OPEN",        label: "Chờ tiếp nhận",  icon: AlertCircle,  color: "amber" },
  { id: "IN_PROGRESS", label: "Đang xử lý",     icon: Clock,        color: "blue" },
  { id: "RESOLVED",    label: "Đã giải quyết",  icon: CheckCircle2, color: "emerald" },
  { id: "CLOSED",      label: "Đã đóng",        icon: XCircle,      color: "slate" },
];

const STATUS_CONFIG = {
  OPEN:        { label: "Chờ tiếp nhận", variant: "warning" },
  IN_PROGRESS: { label: "Đang xử lý",    variant: "info" },
  RESOLVED:    { label: "Đã giải quyết", variant: "success" },
  CLOSED:      { label: "Đã đóng",       variant: "neutral" },
};

const ROLE_CONFIG = {
  LANDLORD: { label: "Chủ trọ",    cls: "bg-blue-100 text-blue-700 dark:bg-blue-950/50 dark:text-blue-400" },
  TENANT:   { label: "Người thuê", cls: "bg-purple-100 text-purple-700 dark:bg-purple-950/50 dark:text-purple-400" },
};

const MOCK_ADMIN_TICKETS = [
  {
    id: "44444444-aaaa-0000-0000-000000000010",
    title: "Không nhận được email reset mật khẩu",
    description: "Tôi bấm 'Quên mật khẩu' nhưng đã 30 phút chưa nhận được email. Nhờ admin kiểm tra giúp.",
    status: "OPEN",
    senderName: "Trần Thị Lan",
    senderRole: "LANDLORD",
    senderEmail: "lan.tran@gmail.com",
    createdAt: "2026-10-07T08:30:00",
    updatedAt: "2026-10-07T08:30:00",
    replies: [],
  },
  {
    id: "44444444-aaaa-0000-0000-000000000011",
    title: "Yêu cầu nâng cấp từ gói Cơ Bản lên gói Pro",
    description: "Tôi muốn nâng gói để quản lý thêm 4 dãy trọ nữa. Nhờ admin hướng dẫn thủ tục thanh toán.",
    status: "IN_PROGRESS",
    senderName: "Trần Thị Lan",
    senderRole: "LANDLORD",
    senderEmail: "lan.tran@gmail.com",
    createdAt: "2026-10-06T14:20:00",
    updatedAt: "2026-10-07T09:15:00",
    replies: [
      {
        from: "ADMIN",
        content: "Đã nhận yêu cầu. Em vui lòng chuyển khoản 299.000đ vào STK 123456789 (Vietcombank).",
        at: "2026-10-07T09:15:00",
      },
    ],
  },
  {
    id: "44444444-aaaa-0000-0000-000000000012",
    title: "[BUG] Không tạo được hóa đơn cho phòng P101 tháng 10",
    description: "Bấm 'Tạo hóa đơn' nhưng báo lỗi 'Không tìm thấy chỉ số điện'. Kiểm tra giúp em ạ.",
    status: "OPEN",
    senderName: "Trần Thị Lan",
    senderRole: "LANDLORD",
    senderEmail: "lan.tran@gmail.com",
    createdAt: "2026-10-07T10:45:00",
    updatedAt: "2026-10-07T10:45:00",
    replies: [],
  },
  {
    id: "44444444-aaaa-0000-0000-000000000013",
    title: "Yêu cầu xuất báo cáo doanh thu Quý 3/2026",
    description: "Cần file Excel báo cáo doanh thu Quý 3 để nộp cho kế toán. Nhờ admin xuất giúp.",
    status: "RESOLVED",
    senderName: "Trần Thị Lan",
    senderRole: "LANDLORD",
    senderEmail: "lan.tran@gmail.com",
    createdAt: "2026-10-05T11:00:00",
    updatedAt: "2026-10-06T15:30:00",
    replies: [
      {
        from: "ADMIN",
        content: "Đã xuất file và gửi vào email lan.tran@gmail.com. Vui lòng kiểm tra hộp thư.",
        at: "2026-10-06T15:30:00",
      },
    ],
  },
  {
    id: "44444444-aaaa-0000-0000-000000000014",
    title: "Tài khoản bị tạm khóa nhầm",
    description: "Sáng nay đăng nhập thì thấy báo 'Tài khoản bị tạm khóa', nhờ admin xem lại giúp em.",
    status: "CLOSED",
    senderName: "Phan Văn Cường",
    senderRole: "LANDLORD",
    senderEmail: "cuong.phan@gmail.com",
    createdAt: "2026-10-04T09:00:00",
    updatedAt: "2026-10-04T10:20:00",
    replies: [
      {
        from: "ADMIN",
        content: "Đã mở khóa tài khoản. Nguyên nhân là hệ thống tự động khóa do phát hiện đăng nhập bất thường. Vui lòng đổi mật khẩu.",
        at: "2026-10-04T10:20:00",
      },
    ],
  },
  {
    id: "44444444-aaaa-0000-0000-000000000015",
    title: "Hỏi về gia hạn gói Premium",
    description: "Gói Premium của tôi còn 5 ngày. Cho hỏi gia hạn sớm có được giảm giá không?",
    status: "IN_PROGRESS",
    senderName: "Trần Thị Lan",
    senderRole: "LANDLORD",
    senderEmail: "lan.tran@gmail.com",
    createdAt: "2026-10-07T07:00:00",
    updatedAt: "2026-10-07T08:30:00",
    replies: [],
  },
  {
    id: "44444444-aaaa-0000-0000-000000000016",
    title: "Không đăng nhập được dù đúng mật khẩu",
    description: "Tôi nhập đúng email và mật khẩu nhưng báo 'Sai thông tin'. Nhờ admin hỗ trợ.",
    status: "OPEN",
    senderName: "Vũ Văn Long",
    senderRole: "TENANT",
    senderEmail: "long.vu@gmail.com",
    createdAt: "2026-10-07T06:00:00",
    updatedAt: "2026-10-07T06:00:00",
    replies: [],
  },
  {
    id: "44444444-aaaa-0000-0000-000000000017",
    title: "Trang hóa đơn bị trắng, không hiện dữ liệu",
    description: "Vào mục 'Hóa đơn' thì trang trắng hoàn toàn. Đã thử F5 và đổi trình duyệt vẫn lỗi.",
    status: "IN_PROGRESS",
    senderName: "Phạm Thị Mai",
    senderRole: "TENANT",
    senderEmail: "mai.pham@gmail.com",
    createdAt: "2026-10-06T20:15:00",
    updatedAt: "2026-10-07T08:00:00",
    replies: [
      {
        from: "ADMIN",
        content: "Đã ghi nhận. Đội kỹ thuật đang kiểm tra, sẽ phản hồi trong 24h.",
        at: "2026-10-07T08:00:00",
      },
    ],
  },
  {
    id: "44444444-aaaa-0000-0000-000000000018",
    title: "Đã thanh toán nhưng hóa đơn chưa cập nhật",
    description: "Tôi chuyển khoản 1.087.500đ hóa đơn tháng 9 hôm qua nhưng hóa đơn vẫn báo UNPAID.",
    status: "RESOLVED",
    senderName: "Hoàng Văn Nam",
    senderRole: "TENANT",
    senderEmail: "nam.hoang@gmail.com",
    createdAt: "2026-10-05T16:45:00",
    updatedAt: "2026-10-06T09:30:00",
    replies: [
      {
        from: "ADMIN",
        content: "Đã kiểm tra, giao dịch thành công. Hóa đơn đã được cập nhật trạng thái PAID. Xin lỗi vì sự bất tiện.",
        at: "2026-10-06T09:30:00",
      },
    ],
  },
  {
    id: "44444444-aaaa-0000-0000-000000000019",
    title: "Yêu cầu xóa tài khoản sau khi hết hợp đồng",
    description: "Tôi đã chuyển đi nơi khác, muốn xóa tài khoản và toàn bộ dữ liệu cá nhân.",
    status: "CLOSED",
    senderName: "Đỗ Thị Hoa",
    senderRole: "TENANT",
    senderEmail: "hoa.do@gmail.com",
    createdAt: "2026-10-03T10:00:00",
    updatedAt: "2026-10-04T14:00:00",
    replies: [
      {
        from: "ADMIN",
        content: "Đã xóa tài khoản và dữ liệu cá nhân theo yêu cầu. Cảm ơn bạn đã sử dụng dịch vụ.",
        at: "2026-10-04T14:00:00",
      },
    ],
  },
  {
    id: "44444444-aaaa-0000-0000-000000000020",
    title: "Tôi nhận được tin nhắn lạ yêu cầu chuyển tiền",
    description: "Có người tự xưng là chủ trọ nhắn Zalo đòi tiền. Nhờ admin cảnh báo mọi người.",
    status: "OPEN",
    senderName: "Phạm Thị Mai",
    senderRole: "TENANT",
    senderEmail: "mai.pham@gmail.com",
    createdAt: "2026-10-07T11:30:00",
    updatedAt: "2026-10-07T11:30:00",
    replies: [],
  },
];

export default function Tickets() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("OPEN");

  const statusCounts = useMemo(() => {
    const c = { OPEN: 0, IN_PROGRESS: 0, RESOLVED: 0, CLOSED: 0 };
    MOCK_ADMIN_TICKETS.forEach((t) => { c[t.status] = (c[t.status] || 0) + 1; });
    return c;
  }, []);

  const filteredTickets = useMemo(() => {
    return MOCK_ADMIN_TICKETS.filter((t) => {
      const matchStatus = t.status === statusFilter;
      const q = searchTerm.toLowerCase();
      const matchSearch =
        !q ||
        t.title.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.senderName.toLowerCase().includes(q) ||
        t.senderEmail.toLowerCase().includes(q);
      return matchStatus && matchSearch;
    });
  }, [searchTerm, statusFilter]);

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
              {MOCK_ADMIN_TICKETS.length} yêu cầu
            </span>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Tiếp nhận và xử lý yêu cầu từ chủ trọ và người thuê
          </p>
        </div>
      </div>

      {/* SEARCH */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:w-80">
          <input
            type="text"
            placeholder="Tìm theo tiêu đề, người gửi, email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full h-9 px-3 text-xs rounded-xl border border-slate-200 bg-white dark:border-neutral-800 dark:bg-neutral-900 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition"
          />
        </div>
      </div>

      {/* TABS: 4 trạng thái */}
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
                  : "border-neutral-200 bg-white hover:border-neutral-400 dark:border-neutral-800 dark:bg-neutral-900/80 dark:hover:border-neutral-700"
              }`}
            >
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                  tab.id === "OPEN"
                    ? "bg-amber-100 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400"
                    : tab.id === "IN_PROGRESS"
                    ? "bg-blue-100 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400"
                    : tab.id === "RESOLVED"
                    ? "bg-emerald-100 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400"
                    : "bg-slate-100 text-slate-500 dark:bg-neutral-800 dark:text-neutral-400"
                }`}
              >
                <Icon className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p
                  className={`text-xs font-semibold ${
                    isActive
                      ? "text-blue-700 dark:text-blue-400"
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
      {filteredTickets.length > 0 ? (
        <div className="space-y-3">
          {filteredTickets.map((ticket) => {
            const statusCfg = STATUS_CONFIG[ticket.status];
            const roleCfg = ROLE_CONFIG[ticket.senderRole];

            return (
              <div
                key={ticket.id}
                className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition hover:shadow-md dark:border-neutral-800 dark:bg-neutral-900"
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
                  {ticket.replies.length > 0 && (
                    <span className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400">
                      <MessageSquare className="h-3 w-3" />
                      {ticket.replies.length} phản hồi
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center p-12 text-center rounded-2xl bg-white dark:bg-neutral-900 border border-gray-100 dark:border-neutral-800">
          <Users className="w-12 h-12 text-gray-300 dark:text-gray-600 mb-3" />
          <h3 className="text-base font-bold text-gray-800 dark:text-gray-200">
            Không có yêu cầu nào
          </h3>
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
            Không có ticket nào ở trạng thái "{STATUS_CONFIG[statusFilter].label}"
          </p>
        </div>
      )}
    </div>
  );
}