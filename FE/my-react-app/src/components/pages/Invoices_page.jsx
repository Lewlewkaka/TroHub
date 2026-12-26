import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Filter } from "lucide-react";
import Badge from "../ui/Badge";
import SearchBar from "../ui/SearchBar";
import AddButton from "../ui/Add_button";
import api from "../util/api";
import InvoiceStats from "../ui/invoice/InvoiceStats";
import InvoiceTable from "../ui/invoice/InvoiceTable";
import InvoiceDetailModal from "../ui/invoice/InvoiceDetailModal";
import InvoiceCreateAllModal from "../ui/invoice/InvoiceCreateAllModal";
import InvoiceQrModal from "../ui/invoice/InvoiceQrModal";

const STATUS_CONFIG = {
  PAID: { key: "paid", text: "Đã thanh toán", variant: "success" },
  UNPAID: { key: "unpaid", text: "Chưa thanh toán", variant: "danger" },
  DRAFT: { key: "draft", text: "Chưa lập hóa đơn", variant: "warning" },
};

const ROOM_STATUS_LABELS = {
  EMPTY: "Phòng trống",
  EMPTY_FROZEN: "Phòng trống (tạm đóng)",
  MAINTENANCE: "Đang bảo trì",
  MAINTENANCE_FROZEN: "Bảo trì (tạm đóng)",
  FROZEN: "Tạm đóng",
  RENTED: "Chưa có hợp đồng",
  RENTED_FROZEN: "Chưa có hợp đồng",
};

const bankConfig = {
  bankId: "MB",
  bankName: "MBBank (Quân Đội)",
  accountNo: "090123456789",
  accountName: "NGUYEN VAN QUAN LY",
};

const monthLabel = (value) => {
  const [year, month] = String(value || "").split("-");
  if (!year || !month) return "—";
  return `${month}/${year}`;
};

const toDisplayId = (billingMonth, invoiceId) =>
  `INV-${String(billingMonth || "").replace("-", "")}-${String(invoiceId || "")
    .slice(-4)
    .toUpperCase()}`;

const mapBoardItem = (item) => {
  const details = Array.isArray(item.details) ? item.details : [];
  const findDetail = (type) => details.find((d) => d.type === type) || {};
  const services = details.filter((d) => d.type === "SERVICE");
  const rent = findDetail("RENT");
  const elec = findDetail("ELECTRICITY");
  const water = findDetail("WATER");
  const pending = Array.isArray(item.pending) ? item.pending : [];
  const hasInvoice = Boolean(item.hasInvoice);
  const canCreate = Boolean(item.canCreate);
  const hasContract = Boolean(item.hasContract);
  const isDraft = !hasInvoice && canCreate;
  const roomStatus = item.roomStatus || "";
  const isMaintenance = roomStatus.startsWith("MAINTENANCE");

  const status = hasInvoice || canCreate
    ? STATUS_CONFIG[item.status] || STATUS_CONFIG.UNPAID
    : {
        key: "empty",
        text: ROOM_STATUS_LABELS[roomStatus] || "Chưa có hợp đồng",
        variant: isMaintenance ? "warning" : "neutral",
      };

  return {
    rowKey: item.invoiceId
      ? `invoice-${item.invoiceId}`
      : `room-${item.roomId}`,
    id: hasInvoice
      ? toDisplayId(item.billingMonth, item.invoiceId)
      : "—",
    invoiceUuid: hasInvoice ? item.invoiceId : null,
    contractId: item.contractId,
    roomId: item.roomId,
    isDraft,
    hasInvoice,
    hasContract,
    canCreate,
    roomStatus,
    room: item.roomName,
    house: item.houseName,
    tenant:
      item.tenantName ||
      (hasContract ? "Chưa có khách thuê" : "Chưa có người thuê"),
    phone: item.tenantPhone || "—",
    coTenantNames: Array.isArray(item.coTenantNames)
      ? item.coTenantNames
      : [],
    month: monthLabel(item.billingMonth),
    details,
    pending,
    readingMonth: item.readingMonth || null,
    hasPending: pending.length > 0,
    roomRent: Number(rent.total || 0),
    elecUnits: Number(elec.quantity || 0),
    elecPrice: Number(elec.unitPrice || 0),
    elecTotal: Number(elec.total || 0),
    waterUnits: Number(water.quantity || 0),
    waterPrice: Number(water.unitPrice || 0),
    waterTotal: Number(water.total || 0),
    servicesTotal: services.reduce((sum, d) => sum + Number(d.total), 0),
    servicesDetail: services.map((d) => ({
      name: d.name,
      quantity: Number(d.quantity),
      unitPrice: Number(d.unitPrice),
      amount: Number(d.total),
    })),
    totalAmount: Number(item.totalAmount || 0),
    paidAmount: Number(item.amountPaid || 0),
    paymentProof: item.paymentProof || null,
    hasDetails: details.length > 0,
    status: status.key,
    statusText: status.text,
    statusVariant: status.variant,
    paidDate:
      item.status === "PAID" && item.updatedAt
        ? item.updatedAt.slice(0, 10)
        : null,
  };
};

const buildVietQrUrl = (invoice) => {
  const addInfo = `TIEN TRO ${invoice.room} ${invoice.month}`;

  return `https://img.vietqr.io/image/${bankConfig.bankId}-${bankConfig.accountNo}-compact2.png?amount=${invoice.totalAmount}&addInfo=${encodeURIComponent(addInfo)}&accountName=${encodeURIComponent(bankConfig.accountName)}`;
};

const todayLocal = () => {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
};

export default function InvoicesPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedMonth, setSelectedMonth] = useState(
    todayLocal().slice(0, 7),
  );

  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [isBatchOpen, setIsBatchOpen] = useState(false);
  const [markingPaidId, setMarkingPaidId] = useState(null);
  const [creatingContractId, setCreatingContractId] = useState(null);
  const [actionError, setActionError] = useState(null);
  const [actionSuccess, setActionSuccess] = useState(null);
  const [board, setBoard] = useState(null);
  const [boardLoading, setBoardLoading] = useState(true);
  const [boardError, setBoardError] = useState(null);

  const requestRef = useRef(0);

  const loadBoard = useCallback(async (month) => {
    if (!month) return;
    const requestId = ++requestRef.current;
    setBoardLoading(true);
    setBoardError(null);
    try {
      const data = await api.get(`/invoice/board?billing_month=${month}`);
      if (requestId !== requestRef.current) return;
      setBoard(data);
    } catch (err) {
      if (requestId !== requestRef.current) return;
      setBoard(null);
      setBoardError(err?.message || "Không tải được danh sách phòng");
    } finally {
      if (requestId === requestRef.current) setBoardLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBoard(selectedMonth);
  }, [selectedMonth, loadBoard]);

  const boardReady = Boolean(board && board.billingMonth === selectedMonth);
  const summary = boardReady ? board.summary || {} : {};

  const rows = useMemo(() => {
    if (!boardReady) return [];
    return (board.items || []).map(mapBoardItem);
  }, [board, boardReady]);

  const keyword = searchTerm.trim().toLowerCase();
  const filteredRows = rows.filter((row) => {
    const matchesSearch =
      !keyword ||
      row.id.toLowerCase().includes(keyword) ||
      row.room.toLowerCase().includes(keyword) ||
      row.house.toLowerCase().includes(keyword) ||
      row.tenant.toLowerCase().includes(keyword) ||
      row.coTenantNames.some((name) =>
        String(name || "").toLowerCase().includes(keyword),
      ) ||
      (row.phone || "").toLowerCase().includes(keyword);
    const matchesStatus =
      statusFilter === "all" || row.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalExpected =
    Number(summary.paidTotal || 0) + Number(summary.unpaidTotal || 0);
  const totalCollected = Number(summary.paidTotal || 0);
  const totalRemaining = Number(summary.unpaidTotal || 0);
  const showLoading =
    boardLoading || (!boardError && !boardReady);

  const handleOpenDetail = (row) => {
    if (!row?.hasInvoice && !row?.canCreate) return;
    setSelectedInvoice(row);
    setIsDetailModalOpen(true);
  };

  const handleOpenQr = (row) => {
    if (!row?.hasInvoice) return;
    setSelectedInvoice(row);
    setIsQrModalOpen(true);
  };

  const handleMarkPaid = async (row) => {
    const invoiceUuid = row?.invoiceUuid;
    if (!invoiceUuid) {
      setActionError("Không xác định được hoá đơn cần thu tiền");
      return false;
    }
    if (markingPaidId) return false;

    setMarkingPaidId(invoiceUuid);
    setActionError(null);
    setActionSuccess(null);
    try {
      await api.post(`/invoice/${invoiceUuid}/pay`, {
        paymentMethod: "Tiền mặt",
      });
      setActionSuccess(`Đã xác nhận thu tiền hoá đơn ${row.id}`);
      await loadBoard(selectedMonth);
      return true;
    } catch (err) {
      setActionError(err?.message || "Không xác nhận được thanh toán");
      return false;
    } finally {
      setMarkingPaidId(null);
    }
  };

  const handleExportDraft = async (row) => {
    if (!row?.canCreate || !row?.contractId) {
      setActionError("Phòng này không thể lập hóa đơn");
      return;
    }
    if (creatingContractId) return;
    setCreatingContractId(row.contractId);
    setActionError(null);
    setActionSuccess(null);
    try {
      await api.post("/invoice", {
        contractId: row.contractId,
        billingMonth: selectedMonth,
      });
      setActionSuccess(
        `Đã xuất hóa đơn phòng ${row.room} tháng ${monthLabel(selectedMonth)}`,
      );
      setIsDetailModalOpen(false);
      await loadBoard(selectedMonth);
    } catch (err) {
      setActionError(err?.message || "Không xuất được hóa đơn");
    } finally {
      setCreatingContractId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Quản lý Hóa đơn &amp; Thu tiền
            </h1>
            <Badge variant="info" size="xs">
              Tháng {monthLabel(selectedMonth)}
            </Badge>
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
            Theo dõi tình hình thu tiền phòng, điện nước và tự động tạo mã VietQR
            thanh toán
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <input
            type="month"
            value={selectedMonth}
            onChange={(e) => {
              if (e.target.value) setSelectedMonth(e.target.value);
            }}
            className="rounded-md border border-gray-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 px-3 py-2 text-xs font-semibold text-gray-700 dark:text-gray-200 outline-none shadow-sm"
          />
          <AddButton onClick={() => setIsBatchOpen(true)}>
            Lập hóa đơn
          </AddButton>
        </div>
      </div>

      {actionError && (
        <div className="rounded-md border border-[#e06c75]/30 bg-[#e06c75]/10 px-4 py-3 text-xs font-semibold text-[#e06c75]">
          {actionError}
        </div>
      )}

      {actionSuccess && (
        <div className="rounded-md border border-[#98c379]/30 bg-[#98c379]/10 px-4 py-3 text-xs font-semibold text-[#2f7d32] dark:text-[#98c379]">
          {actionSuccess}
        </div>
      )}

      <InvoiceStats
        totalExpected={totalExpected}
        totalCollected={totalCollected}
        totalRemaining={totalRemaining}
      />

      {boardReady && (
        <div className="flex flex-wrap items-center gap-2 rounded-md border border-gray-100 bg-white p-3 text-xs text-gray-600 shadow-sm dark:border-neutral-800 dark:bg-neutral-900 dark:text-gray-400">
          <Badge variant="info" size="xs">
            Tổng {summary.roomCount ?? rows.length} phòng
          </Badge>
          <Badge variant="success" size="xs">
            Đã lập {summary.invoicedCount ?? 0} hóa đơn
          </Badge>
          <Badge variant="warning" size="xs">
            Chưa lập {summary.draftCount ?? 0} phòng
          </Badge>
          {Number(summary.emptyRoomCount || 0) > 0 && (
            <Badge variant="neutral" size="xs">
              Chưa có hợp đồng {summary.emptyRoomCount} phòng
            </Badge>
          )}
          {Number(summary.pendingRoomCount || 0) > 0 && (
            <Badge variant="warning" size="xs">
              Thiếu chỉ số {summary.pendingRoomCount} phòng
            </Badge>
          )}
          <span className="sm:ml-auto">
            Tạm tính giỏ:{" "}
            <b className="text-[#61afef]">
              {Number(summary.draftTotal || 0).toLocaleString("vi-VN")} đ
            </b>
            {" · "}
            Điện/nước lấy theo chỉ số tháng{" "}
            <b>{monthLabel(board.readingMonth)}</b>
          </span>
        </div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center justify-between rounded-md bg-white dark:bg-neutral-900 p-4 border border-gray-100 dark:border-neutral-800 shadow-sm">
        <SearchBar
          placeholder="Tìm theo mã hóa đơn, tên khách thuê, số phòng, tòa nhà..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />

        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-gray-600 dark:text-gray-400" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-md border border-gray-200 dark:border-neutral-700 bg-gray-50/50 dark:bg-neutral-800 px-3 py-2 text-sm text-gray-700 dark:text-gray-200 outline-none focus:border-[#61afef] focus:bg-white dark:focus:bg-neutral-900 transition cursor-pointer"
          >
            <option value="all">Tất cả trạng thái</option>
            <option value="paid">Đã thanh toán</option>
            <option value="unpaid">Chưa thanh toán</option>
            <option value="draft">Chưa lập hóa đơn</option>
            <option value="empty">Phòng trống / chưa có hợp đồng</option>
          </select>
        </div>
      </div>

      {boardError && (
        <div className="rounded-md border border-[#e06c75]/30 bg-[#e06c75]/10 px-4 py-3 text-xs text-[#e06c75]">
          {boardError}
        </div>
      )}

      {showLoading && !boardError ? (
        <div className="rounded-md border border-gray-100 bg-white p-6 text-center text-xs text-gray-600 shadow-sm dark:border-neutral-800 dark:bg-neutral-900 dark:text-gray-400">
          Đang tải danh sách phòng tháng {monthLabel(selectedMonth)}...
        </div>
      ) : (
        <InvoiceTable
          rows={filteredRows}
          onOpenDetail={handleOpenDetail}
          onOpenQr={handleOpenQr}
          onMarkPaid={handleMarkPaid}
          onCreateInvoice={handleExportDraft}
          markingPaidId={markingPaidId}
          creatingContractId={creatingContractId}
        />
      )}

      <InvoiceCreateAllModal
        isOpen={isBatchOpen}
        onClose={() => setIsBatchOpen(false)}
        month={selectedMonth}
        onCreated={(month) => loadBoard(month)}
      />

      <InvoiceDetailModal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        invoice={selectedInvoice}
        onOpenQr={handleOpenQr}
        onMarkPaid={handleMarkPaid}
        markingPaidId={markingPaidId}
        onExportDraft={handleExportDraft}
        exportingDraft={creatingContractId === selectedInvoice?.contractId}
      />

      <InvoiceQrModal
        isOpen={isQrModalOpen}
        onClose={() => setIsQrModalOpen(false)}
        invoice={selectedInvoice}
        bankConfig={bankConfig}
        qrUrl={selectedInvoice ? buildVietQrUrl(selectedInvoice) : ""}
      />
    </div>
  );
}
