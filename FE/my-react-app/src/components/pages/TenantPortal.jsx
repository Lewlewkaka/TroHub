import React, { useState } from "react";
import {
  Home,
  FileText,
  AlertTriangle,
  LogOut,
  User,
  Calendar,
  Banknote,
  Send,
  CheckCircle2,
  ArrowUpRight,
  Building2,
  Receipt,
  ShieldCheck,
  Wrench,
} from "lucide-react";
import Modal from "../ui/Modal";

// Dữ liệu hợp đồng mẫu
const MOCK_CONTRACT = {
  roomNumber: "P.101",
  houseName: "Nhà trọ Bình An",
  status: "Đang hiệu lực",
  landlord: {
    name: "Trần Thị Lan",
    phone: "0912345678",
  },
  tenant: {
    name: "Nguyễn Văn Test",
    phone: "0987654321",
  },
  financial: {
    price: "2.500.000 đ/tháng",
    deposit: "2.500.000 đ",
  },
  duration: {
    startDate: "01/01/2026",
    endDate: "31/12/2026",
  },
  rules: `1. Thanh toán tiền phòng đúng hạn từ ngày 01 đến ngày 05 hàng tháng.
2. Giữ gìn vệ sinh chung, không gây ồn ào sau 23h đêm.
3. Không tự ý sửa chữa, thay đổi kết cấu phòng khi chưa có sự đồng ý của chủ trọ.
4. Tắt các thiết bị điện, khóa vòi nước khi ra khỏi phòng.
5. Tuân thủ các quy định về an toàn phòng cháy chữa cháy và an ninh trật tự.`,
};

/* ─── Thẻ số liệu tối giản ─────────────────────────────── */
function StatCard({ icon: Icon, label, value, hint, badge }) {
  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-900">
      <div className="flex items-center justify-between gap-3">
        <span className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
          <Icon className="h-3.5 w-3.5" />
          {label}
        </span>
        {badge}
      </div>
      <p className="mt-3 text-lg font-semibold tracking-tight text-neutral-950 dark:text-white">
        {value}
      </p>
      {hint && (
        <p className="mt-0.5 truncate text-xs text-neutral-500 dark:text-neutral-400">
          {hint}
        </p>
      )}
    </div>
  );
}

/* ─── Thẻ thao tác ─────────────────────────────────────── */
function ActionCard({ icon: Icon, title, description, cta, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex w-full flex-col items-start rounded-2xl border border-neutral-200 bg-white p-5 text-left transition hover:border-neutral-300 hover:bg-neutral-50/60 dark:border-neutral-800 dark:bg-neutral-900 dark:hover:border-neutral-700 dark:hover:bg-neutral-800/40"
    >
      <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-neutral-200 bg-neutral-50 text-neutral-700 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200">
        <Icon className="h-5 w-5" />
      </span>

      <span className="mt-4 text-sm font-semibold text-neutral-950 dark:text-white">
        {title}
      </span>
      <span className="mt-1 text-xs leading-relaxed text-neutral-500 dark:text-neutral-400">
        {description}
      </span>

      <span className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-neutral-900 dark:text-neutral-100">
        {cta}
        <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </span>
    </button>
  );
}

/* ─── Modal hợp đồng: một dòng thông tin ───────────────── */
function InfoRow({ label, value }) {
  return (
    <div className="flex items-center justify-between gap-4 py-1.5">
      <span className="text-xs text-neutral-500 dark:text-neutral-400">
        {label}
      </span>
      <span className="text-right text-xs font-semibold text-neutral-900 dark:text-white">
        {value}
      </span>
    </div>
  );
}

export default function TenantPortal({ user, onLogout }) {
  const [isContractOpen, setIsContractOpen] = useState(false);
  const [isIssueOpen, setIsIssueOpen] = useState(false);

  // Form báo sự cố
  const [issueType, setIssueType] = useState("dien");
  const [issueContent, setIssueContent] = useState("");
  const [issueSent, setIssueSent] = useState(false);

  const handleSendIssue = (e) => {
    e.preventDefault();
    if (!issueContent.trim()) return;
    setIssueSent(true);
    setTimeout(() => {
      setIssueSent(false);
      setIssueContent("");
      setIsIssueOpen(false);
    }, 1500);
  };

  const tenantName = user?.name || MOCK_CONTRACT.tenant.name;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      {/* ─── HEADER ─────────────────────────────────────── */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-neutral-400 dark:text-neutral-500">
            Thông tin cơ bản
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-neutral-950 sm:text-3xl dark:text-white">
            Xin chào, {tenantName}
          </h1>
          <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
            Quản lý hợp đồng thuê và gửi yêu cầu hỗ trợ tới chủ trọ.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-[11px] font-semibold text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            Đang thuê
          </span>
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3 py-1.5 text-[11px] font-semibold text-neutral-600 transition hover:border-neutral-300 hover:text-neutral-900 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400 dark:hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5" />
            Đăng xuất
          </button>
        </div>
      </header>

      {/* ─── TÓM TẮT ────────────────────────────────────── */}
      <section className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          icon={Building2}
          label="Phòng đang thuê"
          value={MOCK_CONTRACT.roomNumber}
          hint={MOCK_CONTRACT.houseName}
        />
        <StatCard
          icon={Receipt}
          label="Hóa đơn tháng này"
          value="3.067.500 đ"
          hint="Tiền phòng + điện nước"
          badge={
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-400">
              <CheckCircle2 className="h-3 w-3" />
              Đã thanh toán
            </span>
          }
        />
        <StatCard
          icon={Calendar}
          label="Thời hạn hợp đồng"
          value={`${MOCK_CONTRACT.duration.startDate} — ${MOCK_CONTRACT.duration.endDate}`}
          hint="Còn hiệu lực"
        />
      </section>

      {/* ─── THAO TÁC ───────────────────────────────────── */}
      <section className="mt-8">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-neutral-950 dark:text-white">
            Thao tác nhanh
          </h2>
          <span className="text-[11px] text-neutral-400 dark:text-neutral-500">
            2 chức năng khả dụng
          </span>
        </div>

        <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-2">
          <ActionCard
            icon={FileText}
            title="Hợp đồng thuê phòng"
            description="Xem thông tin phòng, các bên liên quan, tài chính, thời hạn và nội quy nhà trọ."
            cta="Xem hợp đồng"
            onClick={() => setIsContractOpen(true)}
          />
          <ActionCard
            icon={Wrench}
            title="Báo sự cố / Góp ý"
            description="Gửi thông tin hư hỏng, sự cố kỹ thuật hoặc phản hồi trực tiếp tới chủ trọ."
            cta="Gửi yêu cầu"
            onClick={() => setIsIssueOpen(true)}
          />
        </div>
      </section>

      {/* ─── GHI CHÚ ────────────────────────────────────── */}
      <div className="mt-8 flex items-start gap-3 rounded-2xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-neutral-400 dark:text-neutral-500" />
        <p className="text-xs leading-relaxed text-neutral-500 dark:text-neutral-400">
          Thông tin hợp đồng chỉ hiển thị với bạn và chủ trọ. Mọi yêu cầu sự cố
          sẽ được gửi trực tiếp tới chủ trọ để xử lý.
        </p>
      </div>

      {/* ─── MODAL HỢP ĐỒNG ─────────────────────────────── */}
      <Modal
        isOpen={isContractOpen}
        onClose={() => setIsContractOpen(false)}
        title="Hợp đồng thuê phòng"
        description="Thông tin hợp đồng đang có hiệu lực"
        maxWidth="max-w-2xl"
        bodyClassName="space-y-6 text-sm"
        footer={
          <button
            type="button"
            onClick={() => setIsContractOpen(false)}
            className="rounded-xl bg-neutral-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-neutral-800 sm:text-sm dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-neutral-200"
          >
            Đóng
          </button>
        }
      >
        {/* Phòng + trạng thái */}
        <div className="flex flex-col gap-3 rounded-xl border border-neutral-200 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-neutral-800">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-200">
              <Home className="h-4 w-4" />
            </span>
            <div>
              <p className="text-sm font-semibold text-neutral-950 dark:text-white">
                {MOCK_CONTRACT.roomNumber} · {MOCK_CONTRACT.houseName}
              </p>
              <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                Hợp đồng thuê nhà ở
              </p>
            </div>
          </div>
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            {MOCK_CONTRACT.status}
          </span>
        </div>

        {/* Các bên */}
        <div>
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
            Các bên tham gia
          </p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-neutral-200 p-4 dark:border-neutral-800">
              <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
                <User className="h-3.5 w-3.5" />
                Bên cho thuê
              </p>
              <p className="mt-2 text-sm font-semibold text-neutral-950 dark:text-white">
                {MOCK_CONTRACT.landlord.name}
              </p>
              <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
                {MOCK_CONTRACT.landlord.phone}
              </p>
            </div>

            <div className="rounded-xl border border-neutral-200 p-4 dark:border-neutral-800">
              <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
                <User className="h-3.5 w-3.5" />
                Bên thuê
              </p>
              <p className="mt-2 text-sm font-semibold text-neutral-950 dark:text-white">
                {tenantName}
              </p>
              <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
                {user?.phone || MOCK_CONTRACT.tenant.phone}
              </p>
            </div>
          </div>
        </div>

        {/* Tài chính + thời hạn */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-neutral-200 p-4 dark:border-neutral-800">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
              <Banknote className="h-3.5 w-3.5" />
              Tài chính
            </p>
            <div className="mt-2 divide-y divide-neutral-100 dark:divide-neutral-800">
              <InfoRow label="Giá thuê" value={MOCK_CONTRACT.financial.price} />
              <InfoRow
                label="Tiền cọc"
                value={MOCK_CONTRACT.financial.deposit}
              />
            </div>
          </div>

          <div className="rounded-xl border border-neutral-200 p-4 dark:border-neutral-800">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
              <Calendar className="h-3.5 w-3.5" />
              Thời hạn
            </p>
            <div className="mt-2 divide-y divide-neutral-100 dark:divide-neutral-800">
              <InfoRow
                label="Bắt đầu"
                value={MOCK_CONTRACT.duration.startDate}
              />
              <InfoRow
                label="Kết thúc"
                value={MOCK_CONTRACT.duration.endDate}
              />
            </div>
          </div>
        </div>

        {/* Nội quy */}
        <div>
          <p className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
            <FileText className="h-3.5 w-3.5" />
            Nội quy & điều khoản
          </p>
          <div className="whitespace-pre-line rounded-xl border border-neutral-200 bg-neutral-50/60 p-4 text-xs leading-relaxed text-neutral-600 dark:border-neutral-800 dark:bg-neutral-800/40 dark:text-neutral-300">
            {MOCK_CONTRACT.rules}
          </div>
        </div>
      </Modal>

      {/* ─── MODAL BÁO SỰ CỐ ────────────────────────────── */}
      <Modal
        isOpen={isIssueOpen}
        onClose={() => setIsIssueOpen(false)}
        title="Báo sự cố / Góp ý"
        description="Gửi thông tin sự cố hoặc phản hồi tới chủ trọ"
        maxWidth="max-w-lg"
        bodyClassName="space-y-4 text-sm"
        footer={
          <div className="flex w-full items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setIsIssueOpen(false)}
              className="rounded-xl border border-neutral-200 px-3.5 py-2 text-xs font-semibold text-neutral-600 transition hover:bg-neutral-50 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
            >
              Hủy
            </button>
            <button
              type="submit"
              form="issue-form"
              disabled={issueSent || !issueContent.trim()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-neutral-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-neutral-200"
            >
              {issueSent ? (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  Đã gửi thành công
                </>
              ) : (
                <>
                  <Send className="h-3.5 w-3.5" />
                  Gửi yêu cầu
                </>
              )}
            </button>
          </div>
        }
      >
        <form id="issue-form" onSubmit={handleSendIssue} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
              Loại sự cố / Yêu cầu
            </label>
            <select
              value={issueType}
              onChange={(e) => setIssueType(e.target.value)}
              className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2.5 text-sm text-neutral-800 outline-none transition focus:border-neutral-400 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:focus:border-neutral-500"
            >
              <option value="dien">Hỏng điện / Đèn / Ổ cắm</option>
              <option value="nuoc">Hỏng nước / Rò rỉ / Ống nước</option>
              <option value="thiet_bi">
                Hỏng điều hòa / Nóng lạnh / Máy giặt
              </option>
              <option value="an_ninh">An ninh / Khóa cửa / Thẻ từ</option>
              <option value="khac">Ý kiến đóng góp khác</option>
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
              Mô tả chi tiết
            </label>
            <textarea
              rows={4}
              required
              value={issueContent}
              onChange={(e) => setIssueContent(e.target.value)}
              placeholder="Ví dụ: vòi hoa sen bị rò nước, điều hòa không mát..."
              className="w-full resize-none rounded-xl border border-neutral-200 bg-white p-3 text-sm text-neutral-800 outline-none transition focus:border-neutral-400 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:focus:border-neutral-500"
            />
          </div>

          <div className="flex items-start gap-2 rounded-xl bg-neutral-50 p-3 text-[11px] leading-relaxed text-neutral-500 dark:bg-neutral-800/50 dark:text-neutral-400">
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            Sự cố nghiêm trọng ảnh hưởng an toàn, vui lòng gọi trực tiếp chủ trọ
            để được xử lý ngay.
          </div>
        </form>
      </Modal>
    </div>
  );
}
