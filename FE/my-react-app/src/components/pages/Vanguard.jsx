import { useState } from "react";
import { AlertTriangle, RefreshCw, ReceiptText, ShieldAlert, ShieldCheck } from "lucide-react";
import Badge from "../ui/Badge";
import PaymentCard from "../ui/vanguard/PaymentCard";
import PaymentDetailModal from "../ui/vanguard/PaymentDetailModal";
import {
  INITIAL_PAYMENTS,
  RISK_LEVELS,
  getRiskLevel,
} from "../ui/vanguard/payments";

const FILTERS = [
  { key: "ALL", label: "Tất cả" },
  { key: "SAFE", label: "An toàn" },
  { key: "WARNING", label: "Cảnh báo" },
  { key: "CRITICAL", label: "Nguy hiểm" },
];

function SummaryCard({ icon: Icon, tone, label, value, hint }) {
  return (
    <div className="rounded-md border border-gray-100 bg-white p-5 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
      <div className="flex items-start justify-between gap-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-500">
          {label}
        </span>
        <Icon className={`h-5 w-5 shrink-0 ${tone}`} strokeWidth={1.6} />
      </div>
      <p className="mt-3 text-2xl font-bold text-gray-900 dark:text-white">
        {value}
      </p>
      <p className="mt-1 text-[11px] text-gray-600 dark:text-gray-500">
        {hint}
      </p>
    </div>
  );
}

export default function Vanguard() {
  const [payments, setPayments] = useState(INITIAL_PAYMENTS);
  const [activeFilter, setActiveFilter] = useState("ALL");
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [scanning, setScanning] = useState(false);
  const [lastScan, setLastScan] = useState("10 phút trước");

  const pendingPayments = payments.filter((item) => item.status === "PENDING");
  const criticalPayments = pendingPayments.filter(
    (item) => getRiskLevel(item.riskScore) === "CRITICAL",
  );
  const warningPayments = pendingPayments.filter(
    (item) => getRiskLevel(item.riskScore) === "WARNING",
  );
  const averageScore = pendingPayments.length
    ? Math.round(
        pendingPayments.reduce((sum, item) => sum + item.riskScore, 0) /
          pendingPayments.length,
      )
    : 0;

  const visiblePayments = payments
    .filter(
      (item) =>
        activeFilter === "ALL" || getRiskLevel(item.riskScore) === activeFilter,
    )
    .sort(
      (a, b) =>
        Number(b.status === "PENDING") - Number(a.status === "PENDING") ||
        b.riskScore - a.riskScore,
    );

  const countByLevel = (key) =>
    key === "ALL"
      ? payments.length
      : payments.filter((item) => getRiskLevel(item.riskScore) === key).length;

  const updateStatus = (id, status) => {
    setPayments((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status } : item)),
    );
  };

  const handleRescan = () => {
    setScanning(true);
    setTimeout(() => {
      setScanning(false);
      setLastScan("Vừa xong");
    }, 900);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Vanguard
            </h1>
            <Badge variant="purple" size="xs" dot>
              Explainable AI
            </Badge>
          </div>
          <p className="mt-1 max-w-2xl text-sm text-gray-600 dark:text-neutral-400">
            Chấm điểm rủi ro từng giao dịch thanh toán qua 5 lớp kiểm tra và
            giải thích rõ lý do để duyệt hoặc từ chối.
          </p>

          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-gray-600 dark:text-gray-500">
            {Object.entries(RISK_LEVELS).map(([key, value]) => (
              <span key={key} className="inline-flex items-center gap-1.5">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: value.color }}
                />
                {value.label} ·{" "}
                {key === "SAFE"
                  ? "0–29 điểm"
                  : key === "WARNING"
                    ? "30–69 điểm"
                    : "70–100 điểm"}
              </span>
            ))}
          </div>
        </div>

        <div className="shrink-0 text-right">
          <button
            type="button"
            onClick={handleRescan}
            disabled={scanning}
            className="inline-flex items-center gap-2 rounded-md bg-neutral-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-70 cursor-pointer"
          >
            <RefreshCw
              className={`h-4 w-4 ${scanning ? "animate-spin" : ""}`}
              strokeWidth={1.8}
            />
            {scanning ? "Đang quét..." : "Quét lại"}
          </button>
          <p className="mt-1.5 text-[11px] text-gray-600 dark:text-gray-500">
            Lần quét gần nhất: {lastScan}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          icon={ReceiptText}
          tone="text-[#61afef]"
          label="Chờ duyệt"
          value={pendingPayments.length}
          hint="Giao dịch cần chủ trọ xử lý"
        />
        <SummaryCard
          icon={AlertTriangle}
          tone="text-[#e06c75]"
          label="Nguy hiểm"
          value={criticalPayments.length}
          hint="Từ 70 điểm, khóa duyệt tự động"
        />
        <SummaryCard
          icon={ShieldAlert}
          tone="text-[#e5c07b]"
          label="Cảnh báo"
          value={warningPayments.length}
          hint="Nên xem lại ảnh bill trước khi duyệt"
        />
        <SummaryCard
          icon={ShieldCheck}
          tone="text-[#98c379]"
          label="Điểm rủi ro TB"
          value={averageScore}
          hint="Trung bình các giao dịch chờ duyệt"
        />
      </div>

      <div className="rounded-md border border-gray-100 bg-white p-5 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">
              Giao dịch thanh toán
            </h2>
            <p className="text-xs text-gray-600 dark:text-gray-500">
              Quét từ InvoicePayment, ưu tiên giao dịch rủi ro cao
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {FILTERS.map((filter) => {
              const isActive = activeFilter === filter.key;

              return (
                <button
                  key={filter.key}
                  type="button"
                  onClick={() => setActiveFilter(filter.key)}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    isActive
                      ? "bg-neutral-900 text-white"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-700"
                  }`}
                >
                  {filter.label} ({countByLevel(filter.key)})
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {visiblePayments.length === 0 ? (
        <div className="rounded-md border border-gray-100 bg-white p-10 text-center shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
          <ShieldCheck
            className="mx-auto h-8 w-8 text-gray-400 dark:text-gray-500"
            strokeWidth={1.6}
          />
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
            Không có giao dịch nào trong nhóm này
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {visiblePayments.map((payment) => (
            <PaymentCard
              key={payment.id}
              payment={payment}
              onOpen={setSelectedPayment}
              onApprove={(id) => updateStatus(id, "APPROVED")}
              onReject={(id) => updateStatus(id, "REJECTED")}
            />
          ))}
        </div>
      )}

      <PaymentDetailModal
        payment={selectedPayment}
        onClose={() => setSelectedPayment(null)}
        onApprove={(id) => updateStatus(id, "APPROVED")}
        onReject={(id) => updateStatus(id, "REJECTED")}
      />
    </div>
  );
}
