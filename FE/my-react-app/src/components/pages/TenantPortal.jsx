import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Loader2, ShieldCheck } from "lucide-react";
import api from "../util/api";
import { uploadImages } from "../util/upload";
import PortalHeader from "../ui/tenantPortal/PortalHeader";
import PortalStats from "../ui/tenantPortal/PortalStats";
import PortalReviewCard from "../ui/tenantPortal/PortalReviewCard";
import PortalActions from "../ui/tenantPortal/PortalActions";
import PortalContractModal from "../ui/tenantPortal/PortalContractModal";
import PortalIssueModal from "../ui/tenantPortal/PortalIssueModal";
import PortalTicketsCard from "../ui/tenantPortal/PortalTicketsCard";
import PortalNotificationsCard from "../ui/tenantPortal/PortalNotificationsCard";
import PortalTicketModal from "../ui/tenantPortal/PortalTicketModal";
import { ISSUE_TYPE_LABELS } from "../ui/tenantPortal/issueTypes";

export default function TenantPortal({ user, onLogout }) {
  const navigate = useNavigate();
  const [isContractOpen, setIsContractOpen] = useState(false);
  const [isIssueOpen, setIsIssueOpen] = useState(false);

  const [issueType, setIssueType] = useState("dien");
  const [issueContent, setIssueContent] = useState("");
  const [issueFiles, setIssueFiles] = useState([]);
  const [issueSent, setIssueSent] = useState(false);

  const [contract, setContract] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [contractError, setContractError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [portalRefreshKey, setPortalRefreshKey] = useState(0);
  const [selectedTicket, setSelectedTicket] = useState(null);

  useEffect(() => {
    let cancelled = false;

    const loadContract = async () => {
      setIsLoading(true);
      setContractError("");
      try {
        const data = await api.get("/contract/me");
        if (cancelled) return;
        const payload =
          data && typeof data === "object" && data.contract !== undefined
            ? data.contract
            : data;
        setContract(payload && payload.id ? payload : null);
      } catch (err) {
        if (cancelled) return;
        setContract(null);
        setContractError(err.message || "Không tải được thông tin hợp đồng");
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    loadContract();
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const tenantName =
    contract?.tenant?.name || user?.name || "Khách thuê";
  const tenantPhone = contract?.tenant?.phone || user?.phone || "—";

  const handleOpenTicket = (ticket) => {
    setSelectedTicket({
      ...ticket,
      senderName: contract?.tenant?.name || user?.name || "Bạn",
      senderEmail: user?.email || "tenant@trohub.vn",
      assigneeName: contract?.landlord?.name || "Chủ trọ",
      assigneeEmail: contract?.landlord?.email || "Chủ trọ",
    });
  };

  const handleCloseTicket = () => {
    setSelectedTicket(null);
    setPortalRefreshKey((key) => key + 1);
  };

  const handleTicketUpdated = (updatedTicket) => {
    setSelectedTicket((prev) =>
      prev ? { ...prev, ...updatedTicket } : prev,
    );
    setPortalRefreshKey((key) => key + 1);
  };

  const handleSendIssue = async (e) => {
    e.preventDefault();
    if (!issueContent.trim()) return;

    setIssueSent(true);
    try {
      const imageUrls =
        issueFiles.length > 0 ? await uploadImages(issueFiles) : [];

      const created = await api.post("/api/ticket", {
        title: `[${ISSUE_TYPE_LABELS[issueType] || "Sự cố"}] - ${
          contract?.roomNumber || "Phòng thuê"
        }`,
        description: issueContent,
        roomId: contract?.roomId || null,
      });

      if (imageUrls.length > 0) {
        await api.post(`/api/ticket/${created.id}/images`, { imageUrls });
      }

      setPortalRefreshKey((key) => key + 1);

      setTimeout(() => {
        setIssueSent(false);
        setIssueContent("");
        setIssueFiles([]);
        setIsIssueOpen(false);
      }, 1500);
    } catch (err) {
      setIssueSent(false);
      alert("Không gửi được yêu cầu: " + (err.message || "Vui lòng thử lại"));
    }
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <PortalHeader tenantName={tenantName} onLogout={onLogout} />

      {isLoading && (
        <div className="flex min-h-[400px] items-center justify-center">
          <div className="text-center">
            <Loader2 className="mb-3 h-8 w-8 animate-spin text-[#61afef]" />
            <p className="text-xs text-neutral-600 dark:text-neutral-500">
              Đang tải thông tin hợp đồng...
            </p>
          </div>
        </div>
      )}

      {!isLoading && contractError && (
        <div className="mt-8 flex flex-col items-start gap-3 rounded-md border border-[#e06c75]/30 bg-[#e06c75]/10 px-4 py-3 text-sm text-[#e06c75] sm:flex-row sm:items-center sm:justify-between">
          <span>{contractError}</span>
          <button
            type="button"
            onClick={() => setReloadKey((key) => key + 1)}
            className="rounded-md border border-[#e06c75]/40 px-3 py-1.5 text-xs font-semibold transition hover:bg-[#e06c75]/10"
          >
            Thử lại
          </button>
        </div>
      )}

      {!isLoading && !contractError && !contract && (
        <div className="mt-8 rounded-md border border-neutral-200 bg-white px-4 py-3 text-sm text-neutral-600 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400">
          Bạn chưa có hợp đồng thuê đang hiệu lực. Vui lòng liên hệ chủ trọ để
          được cập nhật.
        </div>
      )}

      {!isLoading && <PortalStats contract={contract} />}

      {!isLoading && (
        <div className="mt-8 grid grid-cols-1 gap-4 lg:grid-cols-[1.5fr_1fr]">
          <PortalTicketsCard
            refreshKey={portalRefreshKey}
            onOpenTicket={handleOpenTicket}
          />
          <PortalNotificationsCard refreshKey={portalRefreshKey} />
        </div>
      )}

      {!isLoading && <PortalReviewCard enabled={user?.role === "TENANT"} />}

      {!isLoading && (
        <PortalActions
          hasContract={Boolean(contract)}
          onOpenContract={() => setIsContractOpen(true)}
          onOpenServices={() => navigate("/report/services")}
          onOpenIssue={() => setIsIssueOpen(true)}
        />
      )}

      <div className="mt-8 flex items-start gap-3 rounded-md border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-neutral-600 dark:text-neutral-500" />
        <p className="text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
          Thông tin hợp đồng chỉ hiển thị với bạn và chủ trọ. Mọi yêu cầu sự cố
          sẽ được gửi trực tiếp tới chủ trọ để xử lý.
        </p>
      </div>

      <PortalContractModal
        isOpen={isContractOpen}
        onClose={() => setIsContractOpen(false)}
        contract={contract}
        tenantName={tenantName}
        tenantPhone={tenantPhone}
      />

      <PortalIssueModal
        isOpen={isIssueOpen}
        onClose={() => setIsIssueOpen(false)}
        issueType={issueType}
        onTypeChange={setIssueType}
        content={issueContent}
        onContentChange={setIssueContent}
        files={issueFiles}
        onFilesChange={setIssueFiles}
        isSent={issueSent}
        onSubmit={handleSendIssue}
      />

      <PortalTicketModal
        ticket={selectedTicket}
        onClose={handleCloseTicket}
        onTicketUpdated={handleTicketUpdated}
      />
    </div>
  );
}
