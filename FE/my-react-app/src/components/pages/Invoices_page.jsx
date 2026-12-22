import React, { useEffect, useMemo, useState } from "react";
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

const MOCK_INVOICES = [
  {
    id: "6f1c2a34-0000-4000-8000-000000000081",
    billingMonth: "2026-08",
    totalAmount: 3067500,
    amountPaid: 3067500,
    status: "PAID",
    paymentProof: null,
    contractId: "1a2b3c4d-0000-4000-8000-000000000001",
    createdAt: "2026-08-01T08:00:00",
    updatedAt: "2026-08-26T09:30:00",
    roomName: "P.101",
    houseName: "Ninh Kiều 1",
    tenantName: "Nguyễn Văn Mười",
    tenantPhone: "0912 345 678",
    details: [
      { id: "d1-01", name: "Tiền thuê phòng", type: "RENT", quantity: 1, unitPrice: 2500000, total: 2500000 },
      { id: "d1-02", name: "Điện sinh hoạt", type: "ELECTRICITY", quantity: 75, unitPrice: 3500, total: 262500 },
      { id: "d1-03", name: "Nước sinh hoạt", type: "WATER", quantity: 7, unitPrice: 25000, total: 175000 },
      { id: "d1-04", name: "Wifi cáp quang", type: "SERVICE", quantity: 1, unitPrice: 100000, total: 100000 },
      { id: "d1-05", name: "Tiền rác vệ sinh", type: "SERVICE", quantity: 1, unitPrice: 30000, total: 30000 },
    ],
  },
  {
    id: "6f1c2a34-0000-4000-8000-000000000082",
    billingMonth: "2026-08",
    totalAmount: 3107500,
    amountPaid: 0,
    status: "UNPAID",
    paymentProof: null,
    contractId: "1a2b3c4d-0000-4000-8000-000000000002",
    createdAt: "2026-08-01T08:05:00",
    updatedAt: "2026-08-01T08:05:00",
    roomName: "P.102",
    houseName: "Ninh Kiều 1",
    tenantName: "Nguyễn Kiều Anh",
    tenantPhone: "0987 654 321",
    details: [
      { id: "d2-01", name: "Tiền thuê phòng", type: "RENT", quantity: 1, unitPrice: 2500000, total: 2500000 },
      { id: "d2-02", name: "Điện sinh hoạt", type: "ELECTRICITY", quantity: 65, unitPrice: 3500, total: 227500 },
      { id: "d2-03", name: "Nước sinh hoạt", type: "WATER", quantity: 6, unitPrice: 25000, total: 150000 },
      { id: "d2-04", name: "Wifi cáp quang", type: "SERVICE", quantity: 1, unitPrice: 100000, total: 100000 },
      { id: "d2-05", name: "Tiền rác vệ sinh", type: "SERVICE", quantity: 1, unitPrice: 30000, total: 30000 },
      { id: "d2-06", name: "Gửi xe máy (1 chiếc)", type: "SERVICE", quantity: 1, unitPrice: 100000, total: 100000 },
    ],
  },
  {
    id: "6f1c2a34-0000-4000-8000-000000000083",
    billingMonth: "2026-08",
    totalAmount: 3545000,
    amountPaid: 3545000,
    status: "PAID",
    paymentProof: null,
    contractId: "1a2b3c4d-0000-4000-8000-000000000003",
    createdAt: "2026-08-01T08:10:00",
    updatedAt: "2026-08-25T14:00:00",
    roomName: "P.201",
    houseName: "Ninh Kiều 1",
    tenantName: "Lâm Văn Hùng",
    tenantPhone: "0977 889 900",
    details: [
      { id: "d3-01", name: "Tiền thuê phòng", type: "RENT", quantity: 1, unitPrice: 2800000, total: 2800000 },
      { id: "d3-02", name: "Điện sinh hoạt", type: "ELECTRICITY", quantity: 90, unitPrice: 3500, total: 315000 },
      { id: "d3-03", name: "Nước sinh hoạt", type: "WATER", quantity: 8, unitPrice: 25000, total: 200000 },
      { id: "d3-04", name: "Wifi cáp quang", type: "SERVICE", quantity: 1, unitPrice: 100000, total: 100000 },
      { id: "d3-05", name: "Tiền rác vệ sinh", type: "SERVICE", quantity: 1, unitPrice: 30000, total: 30000 },
      { id: "d3-06", name: "Gửi xe máy (1 chiếc)", type: "SERVICE", quantity: 1, unitPrice: 100000, total: 100000 },
    ],
  },
  {
    id: "6f1c2a34-0000-4000-8000-000000000084",
    billingMonth: "2026-08",
    totalAmount: 3485000,
    amountPaid: 0,
    status: "UNPAID",
    paymentProof: null,
    contractId: "1a2b3c4d-0000-4000-8000-000000000004",
    createdAt: "2026-08-01T08:15:00",
    updatedAt: "2026-08-01T08:15:00",
    roomName: "P.301",
    houseName: "Ninh Kiều 2",
    tenantName: "Phạm Thu Hằng",
    tenantPhone: "0966 554 433",
    details: [
      { id: "d4-01", name: "Tiền thuê phòng", type: "RENT", quantity: 1, unitPrice: 2900000, total: 2900000 },
      { id: "d4-02", name: "Điện sinh hoạt", type: "ELECTRICITY", quantity: 80, unitPrice: 3500, total: 280000 },
      { id: "d4-03", name: "Nước sinh hoạt", type: "WATER", quantity: 7, unitPrice: 25000, total: 175000 },
      { id: "d4-04", name: "Wifi cáp quang", type: "SERVICE", quantity: 1, unitPrice: 100000, total: 100000 },
      { id: "d4-05", name: "Tiền rác vệ sinh", type: "SERVICE", quantity: 1, unitPrice: 30000, total: 30000 },
    ],
  },
  {
    id: "6f1c2a34-0000-4000-8000-000000000085",
    billingMonth: "2026-08",
    totalAmount: 3910000,
    amountPaid: 3910000,
    status: "PAID",
    paymentProof: null,
    contractId: "1a2b3c4d-0000-4000-8000-000000000005",
    createdAt: "2026-08-01T08:20:00",
    updatedAt: "2026-08-20T10:00:00",
    roomName: "P.101",
    houseName: "Nam Long",
    tenantName: "Võ Hoàng Yến",
    tenantPhone: "0911 223 344",
    details: [
      { id: "d5-01", name: "Tiền thuê phòng", type: "RENT", quantity: 1, unitPrice: 3200000, total: 3200000 },
      { id: "d5-02", name: "Điện sinh hoạt", type: "ELECTRICITY", quantity: 80, unitPrice: 3500, total: 280000 },
      { id: "d5-03", name: "Nước sinh hoạt", type: "WATER", quantity: 8, unitPrice: 25000, total: 200000 },
      { id: "d5-04", name: "Wifi cáp quang", type: "SERVICE", quantity: 1, unitPrice: 100000, total: 100000 },
      { id: "d5-05", name: "Tiền rác vệ sinh", type: "SERVICE", quantity: 1, unitPrice: 30000, total: 30000 },
      { id: "d5-06", name: "Gửi xe máy (1 chiếc)", type: "SERVICE", quantity: 1, unitPrice: 100000, total: 100000 },
    ],
  },
];

const STATUS_CONFIG = {
  PAID: { key: "paid", text: "Đã thanh toán", variant: "success" },
  UNPAID: { key: "unpaid", text: "Chưa thanh toán", variant: "danger" },
};

const bankConfig = {
  bankId: "MB",
  bankName: "MBBank (Quân Đội)",
  accountNo: "090123456789",
  accountName: "NGUYEN VAN QUAN LY",
};

const toDisplayId = (inv) =>
  `INV-${inv.billingMonth.replace("-", "")}-${inv.id.slice(-4).toUpperCase()}`;

const mapInvoice = (inv) => {
  const findDetail = (type) => inv.details.find((d) => d.type === type) || {};
  const services = inv.details.filter((d) => d.type === "SERVICE");
  const rent = findDetail("RENT");
  const elec = findDetail("ELECTRICITY");
  const water = findDetail("WATER");
  const status = STATUS_CONFIG[inv.status] || STATUS_CONFIG.UNPAID;

  return {
    id: toDisplayId(inv),
    invoiceUuid: inv.id,
    room: inv.roomName,
    house: inv.houseName,
    tenant: inv.tenantName || "Chưa có khách thuê",
    phone: inv.tenantPhone || "—",
    month: inv.billingMonth,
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
    totalAmount: Number(inv.totalAmount),
    paidAmount: Number(inv.amountPaid),
    paymentProof: inv.paymentProof || null,
    hasDetails: inv.details.length > 0,
    status: status.key,
    statusText: status.text,
    statusVariant: status.variant,
    paidDate: inv.status === "PAID" ? inv.updatedAt.slice(0, 10) : null,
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
  const [rawInvoices, setRawInvoices] = useState(MOCK_INVOICES);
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
  const [actionError, setActionError] = useState(null);
  const [actionSuccess, setActionSuccess] = useState(null);

  const invoices = useMemo(() => rawInvoices.map(mapInvoice), [rawInvoices]);

  useEffect(() => {
    let cancelled = false;

    api
      .get("/invoice/all")
      .then((data) => {
        if (cancelled || !Array.isArray(data) || data.length === 0) return;
        setRawInvoices(data);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, []);

  const refreshInvoices = async (month) => {
    try {
      const data = await api.get("/invoice/all");
      if (!Array.isArray(data)) return;
      setRawInvoices(data);
      if (month) setSelectedMonth(month);
    } catch {
      /* giữ nguyên dữ liệu hiện tại */
    }
  };

  const handleOpenDetail = (inv) => {
    setSelectedInvoice(inv);
    setIsDetailModalOpen(true);
  };

  const handleOpenQr = (inv) => {
    setSelectedInvoice(inv);
    setIsQrModalOpen(true);
  };

  const handleMarkPaid = async (invoice) => {
    const invoiceUuid = invoice?.invoiceUuid;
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

      setRawInvoices((prev) =>
        prev.map((item) =>
          item.id === invoiceUuid
            ? {
                ...item,
                status: "PAID",
                amountPaid: item.totalAmount,
                updatedAt: new Date().toISOString(),
              }
            : item,
        ),
      );

      setSelectedInvoice((prev) =>
        prev && prev.invoiceUuid === invoiceUuid
          ? {
              ...prev,
              status: "paid",
              statusText: STATUS_CONFIG.PAID.text,
              statusVariant: STATUS_CONFIG.PAID.variant,
              paidAmount: prev.totalAmount,
              paidDate: todayLocal(),
            }
          : prev,
      );

      setActionSuccess(`Đã xác nhận thu tiền hoá đơn ${invoice.id}`);
      refreshInvoices();
      return true;
    } catch (err) {
      setActionError(err?.message || "Không xác nhận được thanh toán");
      return false;
    } finally {
      setMarkingPaidId(null);
    }
  };

  const monthInvoices = invoices.filter((inv) => inv.month === selectedMonth);

  const filteredInvoices = invoices.filter((inv) => {
    const matchesSearch =
      inv.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      inv.tenant.toLowerCase().includes(searchTerm.toLowerCase()) ||
      inv.room.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === "all" || inv.status === statusFilter;
    const matchesMonth = inv.month === selectedMonth;

    return matchesSearch && matchesStatus && matchesMonth;
  });

  const totalExpected = monthInvoices.reduce(
    (acc, curr) => acc + curr.totalAmount,
    0,
  );
  const totalCollected = monthInvoices.reduce(
    (acc, curr) => acc + curr.paidAmount,
    0,
  );
  const totalRemaining = totalExpected - totalCollected;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Quản lý Hóa đơn & Thu tiền
            </h1>
            <Badge variant="info" size="xs">
              Tháng {selectedMonth}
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
            onChange={(e) => setSelectedMonth(e.target.value)}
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

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center justify-between rounded-md bg-white dark:bg-neutral-900 p-4 border border-gray-100 dark:border-neutral-800 shadow-sm">
        <SearchBar
          placeholder="Tìm theo mã HĐ, tên khách thuê, số phòng..."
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
          </select>
        </div>
      </div>

      <InvoiceTable
        invoices={filteredInvoices}
        onOpenDetail={handleOpenDetail}
        onOpenQr={handleOpenQr}
        onMarkPaid={handleMarkPaid}
        markingPaidId={markingPaidId}
      />

      <InvoiceCreateAllModal
        isOpen={isBatchOpen}
        onClose={() => setIsBatchOpen(false)}
        month={selectedMonth}
        onCreated={refreshInvoices}
      />

      <InvoiceDetailModal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        invoice={selectedInvoice}
        onOpenQr={handleOpenQr}
        onMarkPaid={handleMarkPaid}
        markingPaidId={markingPaidId}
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
