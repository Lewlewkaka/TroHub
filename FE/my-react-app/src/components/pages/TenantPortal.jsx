import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  FileText,
  AlertTriangle,
  LogOut,
  Calendar,
  Send,
  CheckCircle2,
  Building2,
  Receipt,
  ShieldCheck,
  Wrench,
  Printer,
  ClipboardList,
  Loader2,
  ArrowUpRight,
} from "lucide-react";
import Modal from "../ui/Modal";
import api from "../util/api";

const MOCK_CONTRACT = {
  id: "HD-2026-001",
  roomNumber: "P.101",
  roomId: null,
  houseName: "Nhà trọ Bình An",
  houseAddress: "Hẻm 132, Đường 3/2, Q. Ninh Kiều, TP. Cần Thơ",
  status: "Đang hiệu lực",
  landlord: {
    name: "Trần Thị Lan",
    phone: "0912 345 678",
    cccd: "123456789012",
    cccdIssueDate: "01/01/2020",
    cccdIssuePlace: "Công an TP. Cần Thơ",
    address: "P. An Khánh, Q. Ninh Kiều, TP. Cần Thơ",
  },
  tenant: {
    name: "Khách thuê",
    phone: "0987 654 321",
    cccd: "012345678906",
    cccdIssueDate: "12/08/2021",
    cccdIssuePlace: "Công an TP. Cần Thơ",
    dob: "2002",
    gender: "Nam",
    address: "Ấp Mỹ Hòa, H. Bình Tân, Vĩnh Long",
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
    <div className="rounded-md border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-900 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <span className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-neutral-600 dark:text-neutral-500">
          {Icon && <Icon className="h-3.5 w-3.5" />}
          {label}
        </span>
        {badge}
      </div>
      <p className="mt-3 text-lg font-semibold tracking-tight text-neutral-950 dark:text-white">
        {value}
      </p>
      {hint && (
        <p className="mt-0.5 truncate text-xs text-neutral-600 dark:text-neutral-400">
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
      className="group flex w-full flex-col items-start rounded-md border border-neutral-200 bg-white p-5 text-left transition hover:border-neutral-300 hover:bg-neutral-50/60 dark:border-neutral-800 dark:bg-neutral-900 dark:hover:border-neutral-700 dark:hover:bg-neutral-800/40 shadow-sm cursor-pointer"
    >
      <span className="flex h-10 w-10 items-center justify-center rounded-md border border-neutral-200 bg-neutral-50 text-neutral-700 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200">
        {Icon && <Icon className="h-5 w-5" />}
      </span>

      <span className="mt-4 text-sm font-semibold text-neutral-950 dark:text-white">
        {title}
      </span>
      <span className="mt-1 text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
        {description}
      </span>

      <span className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-neutral-900 dark:text-neutral-100">
        {cta}
        <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </span>
    </button>
  );
}

const parseVnDate = (value) => {
  const parts = String(value || "").split("/");
  if (parts.length !== 3) return null;
  const [day, month, year] = parts.map(Number);
  return new Date(year, month - 1, day);
};

const getDurationMonths = (start, end) => {
  const startDate = parseVnDate(start);
  const endDate = parseVnDate(end);
  if (!startDate || !endDate) return "—";
  const days = (endDate.getTime() - startDate.getTime()) / 86400000;
  return Math.max(Math.round(days / 30.44), 0);
};

function ContractDocument({ contract, tenantName, tenantPhone }) {
  const signedDate = new Date();
  const duration = getDurationMonths(
    contract?.duration?.startDate,
    contract?.duration?.endDate,
  );
  const landlord = contract?.landlord || {};
  const tenant = contract?.tenant || {};

  return (
    <div className="rounded-md border border-neutral-200 bg-[#fcfbf7] p-6 font-serif text-[13px] leading-relaxed text-neutral-800 shadow-sm sm:p-10">
      
      <div className="mb-4 flex items-center justify-between font-sans text-[10px] uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
        <span>Mã hợp đồng: {contract.id}</span>
        <span>{contract.status}</span>
      </div>
      
      <div className="text-center">
        <p className="text-sm font-bold uppercase tracking-wide">
          Cộng hòa xã hội chủ nghĩa Việt Nam
        </p>
        <p className="mt-0.5 text-sm font-bold">Độc lập – Tự do – Hạnh phúc</p>
        <div className="mx-auto mt-1.5 h-px w-40 bg-neutral-400" />
      </div>

      <h2 className="mt-7 text-center text-xl font-bold uppercase tracking-wide">
        Hợp đồng cho thuê nhà ở
      </h2>

      <p className="mt-2 text-right italic">
        TP. Cần Thơ, ngày {signedDate.getDate()} tháng {signedDate.getMonth() + 1}{" "}
        năm {signedDate.getFullYear()}
      </p>

      <p className="mt-4 text-justify">
        Căn cứ Bộ luật Dân sự số 91/2015/QH13 và Luật Nhà ở số 65/2014/QH13;
        căn cứ nhu cầu và khả năng của các bên, hôm nay hai bên chúng tôi gồm:
      </p>

      
      <div className="mt-4">
        <p className="font-bold">1. Bên cho thuê (Bên A):</p>
        <div className="mt-1 space-y-0.5 pl-4">
          <p>
            Ông/Bà: <b>{landlord.name}</b>
          </p>
          <p>
            CMND/CCCD số: {landlord.cccd || "Chưa cập nhật"} — cấp ngày{" "}
            {landlord.cccdIssueDate || "—"} tại {landlord.cccdIssuePlace || "—"}
          </p>
          <p>Hộ khẩu thường trú: {landlord.address || "Chưa cập nhật"}</p>
          <p>Điện thoại: {landlord.phone || "Chưa cập nhật"}</p>
          <p>
            Là chủ sở hữu dãy trọ <b>{contract.houseName}</b> tại địa chỉ:{" "}
            {contract.houseAddress}
          </p>
        </div>
      </div>

      
      <div className="mt-4">
        <p className="font-bold">2. Bên thuê (Bên B):</p>
        <div className="mt-1 space-y-0.5 pl-4">
          <p>
            Ông/Bà: <b>{tenantName}</b>
          </p>
          <p>
            CMND/CCCD số: {tenant.cccd || "Chưa cập nhật"} — cấp ngày{" "}
            {tenant.cccdIssueDate || "—"} tại {tenant.cccdIssuePlace || "—"}
          </p>
          <p>
            Sinh năm: {tenant.dob || "—"} — Giới tính: {tenant.gender || "—"}
          </p>
          <p>Hộ khẩu thường trú: {tenant.address || "Chưa cập nhật"}</p>
          <p>Điện thoại: {tenantPhone}</p>
        </div>
      </div>

      <p className="mt-4 text-justify">
        Hai bên cùng thỏa thuận ký kết hợp đồng thuê nhà ở với các điều khoản
        sau:
      </p>

      
      <div className="mt-4 space-y-1">
        <p className="font-bold">Điều 1. Đối tượng và mục đích thuê</p>
        <p>
          1.1. Bên A đồng ý cho Bên B thuê toàn bộ phòng{" "}
          <b>{contract.roomNumber}</b> thuộc dãy trọ{" "}
          <b>{contract.houseName}</b>, địa chỉ: {contract.houseAddress}.
        </p>
        <p>
          1.2. Mục đích thuê: để ở và sinh hoạt cá nhân. Bên B không được tự ý
          chuyển đổi mục đích sử dụng hoặc cho người khác thuê lại.
        </p>
      </div>

      
      <div className="mt-4 space-y-1">
        <p className="font-bold">Điều 2. Thời hạn thuê</p>
        <p>
          2.1. Thời hạn thuê là <b>{duration} tháng</b>, bắt đầu từ ngày{" "}
          <b>{contract.duration.startDate}</b> đến ngày{" "}
          <b>{contract.duration.endDate}</b>.
        </p>
        <p>
          2.2. Trước khi hết hạn 30 ngày, nếu hai bên có nhu cầu tiếp tục thì
          thương lượng gia hạn và ký phụ lục hợp đồng mới.
        </p>
      </div>

      
      <div className="mt-4 space-y-1">
        <p className="font-bold">Điều 3. Tiền thuê và tiền cọc</p>
        <p>
          3.1. Tiền thuê hàng tháng là{" "}
          <b>{contract.financial.price}</b>. Bên B thanh toán trước ngày 05
          hàng tháng.
        </p>
        <p>
          3.2. Tiền cọc giữ chỗ là <b>{contract.financial.deposit}</b>, được
          hoàn trả khi kết thúc hợp đồng sau khi trừ các khoản nợ tiền phòng,
          điện, nước và chi phí hư hỏng (nếu có).
        </p>
        <p>
          3.3. Tiền điện, nước và các dịch vụ khác được tính theo chỉ số thực tế
          và bảng giá thỏa thuận của dãy trọ.
        </p>
      </div>

      
      <div className="mt-4 space-y-1">
        <p className="font-bold">Điều 4. Quyền và nghĩa vụ của các bên</p>
        <p className="font-semibold">4.1. Bên A có trách nhiệm:</p>
        <p className="pl-4">
          – Bàn giao phòng và trang thiết bị đúng hiện trạng đã thỏa thuận.
        </p>
        <p className="pl-4">
          – Đảm bảo điều kiện sinh hoạt, sửa chữa các hư hỏng thuộc kết cấu
          công trình.
        </p>
        <p className="pl-4">
          – Hoàn trả tiền cọc đúng thời hạn sau khi thanh lý hợp đồng.
        </p>
        <p className="font-semibold">4.2. Bên B có trách nhiệm:</p>
        <p className="pl-4">
          – Thanh toán đầy đủ tiền phòng và các khoản phí đúng hạn.
        </p>
        <p className="pl-4">
          – Giữ gìn vệ sinh, bảo quản tài sản và không gây ồn ào ảnh hưởng đến
          các hộ xung quanh.
        </p>
        <p className="pl-4">
          – Không tự ý sửa chữa, thay đổi kết cấu phòng khi chưa có sự đồng ý
          của Bên A.
        </p>
      </div>

      
      <div className="mt-4 space-y-1">
        <p className="font-bold">Điều 5. Nội quy dãy trọ</p>
        <p className="whitespace-pre-line pl-4">{contract.rules}</p>
      </div>

      
      <div className="mt-4 space-y-1">
        <p className="font-bold">Điều 6. Chấm dứt hợp đồng</p>
        <p>
          6.1. Một trong hai bên có quyền đơn phương chấm dứt hợp đồng khi bên
          còn lại vi phạm nghiêm trọng các điều khoản đã cam kết.
        </p>
        <p>
          6.2. Khi chấm dứt hợp đồng trước thời hạn, bên muốn chấm dứt phải báo
          trước cho bên còn lại ít nhất 30 ngày và bàn giao lại phòng đúng hiện
          trạng.
        </p>
      </div>

      
      <div className="mt-4 space-y-1">
        <p className="font-bold">Điều 7. Điều khoản chung</p>
        <p>
          7.1. Hợp đồng này được lập thành 02 bản có giá trị pháp lý như nhau,
          mỗi bên giữ 1 bản.
        </p>
        <p>
          7.2. Mọi sửa đổi, bổ sung hợp đồng phải được hai bên thống nhất bằng
          văn bản và có chữ ký xác nhận.
        </p>
        <p>
          7.3. Hợp đồng có hiệu lực kể từ ngày ký cho đến khi hết thời hạn thuê
          hoặc hai bên thanh lý hợp đồng.
        </p>
      </div>

      
      <div className="mt-10 grid grid-cols-2 gap-6 text-center">
        <div>
          <p className="font-bold uppercase">Bên A</p>
          <p className="text-[11px] italic">(Ký, ghi rõ họ tên)</p>
          <p className="mt-16 text-sm font-semibold">{landlord.name}</p>
        </div>
        <div>
          <p className="font-bold uppercase">Bên B</p>
          <p className="text-[11px] italic">(Ký, ghi rõ họ tên)</p>
          <p className="mt-16 text-sm font-semibold">{tenantName}</p>
        </div>
      </div>
    </div>
  );
}

export default function TenantPortal({ user, onLogout }) {
  const navigate = useNavigate();
  const [isContractOpen, setIsContractOpen] = useState(false);
  const [isIssueOpen, setIsIssueOpen] = useState(false);

  const [issueType, setIssueType] = useState("dien");
  const [issueContent, setIssueContent] = useState("");
  const [issueSent, setIssueSent] = useState(false);

  const [contract, setContract] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [contractError, setContractError] = useState("");

  useEffect(() => {
    let cancelled = false;
    const loadContract = async () => {
      setIsLoading(true);
      setContractError("");
      try {
        const data = await api.get("/contract/me");
        if (cancelled) return;
        if (data && data.id) {
          setContract(data);
        } else {
          setContract(MOCK_CONTRACT);
        }
      } catch (err) {
        if (cancelled) return;
        console.warn("Chưa tải được hợp đồng từ API, dùng dữ liệu mặc định:", err);
        setContract(MOCK_CONTRACT);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };
    loadContract();
    return () => {
      cancelled = true;
    };
  }, []);

  // Fallback tenant name if no contract data yet
  const tenantName = contract?.tenant?.name || contract?.user?.name || user?.name || "Khách thuê";

  const handleSendIssue = async (e) => {
    e.preventDefault();
    if (!issueContent.trim()) return;

    setIssueSent(true);
    try {
      const issueTypeLabels = {
        dien: "Hỏng điện / Đèn / Ổ cắm",
        nuoc: "Hỏng nước / Rò rỉ / Ống nước",
        thiet_bi: "Hỏng điều hòa / Nóng lạnh / Máy giặt",
        an_ninh: "An ninh / Khóa cửa / Thẻ từ",
        khac: "Ý kiến đóng góp khác",
      };

      await api.post("/api/ticket", {
        title: `[${issueTypeLabels[issueType] || "Sự cố"}] - ${contract?.roomNumber || "Phòng thuê"}`,
        description: issueContent,
        roomId: contract?.roomId || null,
      });

      setTimeout(() => {
        setIssueSent(false);
        setIssueContent("");
        setIsIssueOpen(false);
      }, 1500);
    } catch (err) {
      setIssueSent(false);
      alert("Không gửi được yêu cầu: " + (err.message || "Vui lòng thử lại"));
    }
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-neutral-600 dark:text-neutral-500">
            Thông tin cơ bản
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-neutral-950 sm:text-3xl dark:text-white">
            Xin chào, {tenantName}
          </h1>
          <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
            Quản lý hợp đồng thuê và gửi yêu cầu hỗ trợ tới chủ trọ.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#98c379]/30 bg-[#98c379]/10 px-3 py-1.5 text-[11px] font-semibold text-[#98c379]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#98c379]" />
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

      {/* Loading state */}
      {isLoading && (
        <div className="flex min-h-[400px] items-center justify-center">
          <div className="text-center">
            <Loader2 className="mb-3 h-8 w-8 animate-spin text-[#61afef]" />
            <p className="text-xs text-neutral-600 dark:text-neutral-500">Đang tải thông tin hợp đồng...</p>
          </div>
        </div>
      )}

      {/* Error state */}
      {contractError && (
        <div className="rounded-md border border-[#e06c75]/30 bg-[#e06c75]/10 px-4 py-3 text-sm text-[#e06c75] mb-4">
          {contractError}
        </div>
      )}

      
      <section className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          icon={Building2}
          label="Phòng đang thuê"
          value={contract?.roomNumber || "—"}
          hint={contract?.houseName || "—"}
        />
        <StatCard
          icon={Receipt}
          label="Hóa đơn tháng này"
          value={
            contract?.latestInvoice?.totalAmount
              ? `${Number(contract.latestInvoice.totalAmount).toLocaleString("vi-VN")} đ`
              : (contract?.financial?.price || "—")
          }
          hint={
            contract?.latestInvoice?.billingMonth
              ? `Kỳ tháng ${contract.latestInvoice.billingMonth}`
              : "Tiền phòng hàng tháng"
          }
          badge={
            contract?.latestInvoice?.status === "PAID" ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-[#98c379]/30 bg-[#98c379]/10 px-2 py-0.5 text-[10px] font-semibold text-[#98c379]">
                <CheckCircle2 className="h-3 w-3" />
                Đã thanh toán
              </span>
            ) : contract?.latestInvoice ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-[#e5c07b]/30 bg-[#e5c07b]/10 px-2 py-0.5 text-[10px] font-semibold text-[#e5c07b]">
                Chưa thanh toán
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full border border-neutral-200 bg-neutral-100 px-2 py-0.5 text-[10px] font-medium text-neutral-600 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-300">
                Chờ xuất HĐ
              </span>
            )
          }
        />
        <StatCard
          icon={Calendar}
          label="Thời hạn hợp đồng"
          value={
            contract?.duration?.startDate && contract?.duration?.endDate
              ? `${contract.duration.startDate} — ${contract.duration.endDate}`
              : "—"
          }
          hint={contract?.status || "Còn hiệu lực"}
        />
      </section>

      
      <section className="mt-8">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-neutral-950 dark:text-white">
            Thao tác nhanh
          </h2>
          <span className="text-[11px] text-neutral-600 dark:text-neutral-500">
            3 chức năng khả dụng
          </span>
        </div>

        <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-3">
          <ActionCard
            icon={FileText}
            title="Hợp đồng thuê phòng"
            description="Xem thông tin phòng, các bên liên quan, tài chính, thời hạn và nội quy nhà trọ."
            cta="Xem hợp đồng"
            onClick={() => setIsContractOpen(true)}
          />
          <ActionCard
            icon={ClipboardList}
            title="Đăng ký dịch vụ"
            description="Chọn dịch vụ thêm như gửi xe, dọn phòng, bảo trì cho từng tháng trước khi lập hoá đơn."
            cta="Quản lý dịch vụ"
            onClick={() => navigate("/report/services")}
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

      
      <div className="mt-8 flex items-start gap-3 rounded-md border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-neutral-600 dark:text-neutral-500" />
        <p className="text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
          Thông tin hợp đồng chỉ hiển thị với bạn và chủ trọ. Mọi yêu cầu sự cố
          sẽ được gửi trực tiếp tới chủ trọ để xử lý.
        </p>
      </div>

      
      <Modal
        isOpen={isContractOpen}
        onClose={() => setIsContractOpen(false)}
        title="Chi tiết hợp đồng"
        description={
          contract
            ? `${contract.id} · Phòng ${contract.roomNumber} - ${contract.houseName}`
            : "Chi tiết hợp đồng"
        }
        maxWidth="max-w-4xl"
        bodyClassName="text-sm"
        footer={
          <>
            <button
              type="button"
              onClick={() => setIsContractOpen(false)}
              className="rounded-md px-4 py-2 text-xs font-semibold text-gray-600 transition hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800"
            >
              Đóng
            </button>
            <button
              type="button"
              onClick={() =>
                alert("Chức năng in hợp đồng sẽ được hoàn thiện sau.")
              }
              className="inline-flex items-center gap-1.5 rounded-md bg-neutral-900 px-5 py-2 text-xs font-semibold text-white shadow-md transition hover:bg-neutral-800 dark:border dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100 dark:hover:bg-neutral-700"
            >
              <Printer className="h-4 w-4" />
              In hợp đồng
            </button>
          </>
        }
      >
        {contract && (
          <ContractDocument
            contract={contract}
            tenantName={tenantName}
            tenantPhone={user?.phone || contract?.tenant?.phone || contract?.user?.phone || "—"}
          />
        )}
      </Modal>

      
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
              className="rounded-md border border-neutral-200 px-3.5 py-2 text-xs font-semibold text-neutral-600 transition hover:bg-neutral-50 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
            >
              Hủy
            </button>
            <button
              type="submit"
              form="issue-form"
              disabled={issueSent || !issueContent.trim()}
              className="inline-flex items-center gap-1.5 rounded-md bg-neutral-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-neutral-200"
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
              className="w-full rounded-md border border-neutral-200 bg-white px-3 py-2.5 text-sm text-neutral-800 outline-none transition focus:border-neutral-400 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:focus:border-neutral-500"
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
              className="w-full resize-none rounded-md border border-neutral-200 bg-white p-3 text-sm text-neutral-800 outline-none transition focus:border-neutral-400 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:focus:border-neutral-500"
            />
          </div>

          <div className="flex items-start gap-2 rounded-md bg-neutral-50 p-3 text-[11px] leading-relaxed text-neutral-600 dark:bg-neutral-800/50 dark:text-neutral-400">
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            Sự cố nghiêm trọng ảnh hưởng an toàn, vui lòng gọi trực tiếp chủ trọ
            để được xử lý ngay.
          </div>
        </form>
      </Modal>
    </div>
  );
}