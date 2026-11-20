import { AlertTriangle, CheckCircle2, ShieldAlert } from "lucide-react";
import Badge from "../Badge";
import Modal from "../Modal";
import {
  PAYMENT_METHODS,
  PAYMENT_STATUS,
  RISK_LEVELS,
  getRiskLevel,
} from "./payments";

const formatMoney = (value) =>
  `${new Intl.NumberFormat("vi-VN").format(value || 0)}đ`;

function InfoRow({ label, value }) {
  return (
    <div className="rounded-md border border-gray-100 bg-gray-50/70 p-3 dark:border-neutral-800 dark:bg-neutral-800/40">
      <p className="text-[11px] text-gray-600 dark:text-gray-500">{label}</p>
      <p className="mt-0.5 text-sm font-semibold text-gray-900 dark:text-white">
        {value}
      </p>
    </div>
  );
}

export default function PaymentDetailModal({
  payment,
  onClose,
  onApprove,
  onReject,
}) {
  if (!payment) return null;

  const level = getRiskLevel(payment.riskScore);
  const risk = RISK_LEVELS[level];
  const status = PAYMENT_STATUS[payment.status];
  const isPending = payment.status === "PENDING";

  return (
    <Modal
      isOpen
      onClose={onClose}
      title="Chi tiết giao dịch"
      description={`Mã ${payment.id} · ${payment.paidAt}`}
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md px-4 py-2 text-xs font-semibold text-gray-600 transition hover:bg-gray-100 cursor-pointer dark:text-neutral-400 dark:hover:bg-neutral-800"
          >
            Đóng
          </button>

          {isPending && (
            <>
              <button
                type="button"
                onClick={() => {
                  onReject(payment.id);
                  onClose();
                }}
                className="whitespace-nowrap rounded-md bg-gray-100 px-4 py-2 text-xs font-semibold text-gray-700 transition hover:bg-gray-200 cursor-pointer dark:bg-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-700"
              >
                Từ chối
              </button>
              <button
                type="button"
                onClick={() => {
                  onApprove(payment.id);
                  onClose();
                }}
                className="whitespace-nowrap rounded-md bg-neutral-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-neutral-800 cursor-pointer"
              >
                Duyệt thủ công
              </button>
            </>
          )}
        </>
      }
    >
      <div className="rounded-md border border-gray-100 p-4 dark:border-neutral-800">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs text-gray-600 dark:text-gray-500">
              Điểm rủi ro
            </p>
            <p
              className="mt-0.5 text-3xl font-extrabold"
              style={{ color: risk.color }}
            >
              {payment.riskScore}
              <span className="ml-1 text-sm font-semibold text-gray-500">
                /100
              </span>
            </p>
          </div>
          <Badge variant={risk.variant} size="sm" dot>
            {risk.label}
          </Badge>
        </div>

        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-gray-100 dark:bg-neutral-800">
          <div
            className="h-full rounded-full"
            style={{
              width: `${payment.riskScore}%`,
              backgroundColor: risk.color,
            }}
          />
        </div>
        <p className="mt-2 text-[11px] text-gray-600 dark:text-gray-500">
          0–29 An toàn · 30–69 Cảnh báo · 70–100 Nguy hiểm
        </p>
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <InfoRow label="Người chuyển" value={`${payment.tenant} · ${payment.room}`} />
        <InfoRow label="Dãy trọ" value={payment.house} />
        <InfoRow label="Số tiền nhận" value={formatMoney(payment.amount)} />
        <InfoRow label="Tiền hóa đơn" value={formatMoney(payment.invoiceTotal)} />
        <InfoRow
          label="Phương thức"
          value={PAYMENT_METHODS[payment.method]}
        />
        <InfoRow
          label="Trạng thái hóa đơn"
          value={payment.invoiceStatus === "PAID" ? "Đã tất toán" : "Chưa thanh toán"}
        />
        <InfoRow
          label="Ảnh bill"
          value={payment.hasProof ? "Đã đính kèm" : "Không có"}
        />
        <InfoRow label="Trạng thái giao dịch" value={status.label} />
      </div>

      <div>
        <h4 className="mb-2 flex items-center gap-1.5 text-sm font-bold text-gray-900 dark:text-white">
          <ShieldAlert
            className="h-4 w-4"
            style={{ color: risk.color }}
            strokeWidth={1.8}
          />
          Vì sao giao dịch bị đánh dấu?
        </h4>

        {payment.reasons.length === 0 ? (
          <p className="flex items-center gap-2 rounded-md border border-[#98c379]/20 bg-[#98c379]/5 p-3 text-sm text-gray-600 dark:text-gray-300">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#98c379]" />
            Không phát hiện dấu hiệu bất thường ở cả 5 lớp kiểm tra.
          </p>
        ) : (
          <ul className="space-y-2">
            {payment.reasons.map((reason, index) => (
              <li
                key={reason.rule}
                className="rounded-md border border-gray-100 p-3 dark:border-neutral-800"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-gray-900 dark:text-white">
                    {index + 1}. {reason.rule}
                  </span>
                  <span className="shrink-0 text-xs font-bold text-[#e5c07b]">
                    +{reason.points} điểm
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-gray-600 dark:text-gray-400">
                  {reason.detail}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>

      {isPending && level === "CRITICAL" && (
        <p className="flex items-start gap-2 rounded-md border border-[#e06c75]/20 bg-[#e06c75]/5 p-3 text-xs leading-relaxed text-[#e06c75]">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.8} />
          Giao dịch nguy hiểm đã bị khóa duyệt tự động. Hãy kiểm tra kỹ lý do và
          ảnh bill trước khi bấm "Duyệt thủ công".
        </p>
      )}
    </Modal>
  );
}
