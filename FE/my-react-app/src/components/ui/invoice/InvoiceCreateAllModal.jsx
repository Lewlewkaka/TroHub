import { useEffect, useState } from "react";
import {
  CheckCircle2,
  CircleAlert,
  Loader2,
  Receipt,
} from "lucide-react";
import api from "../../util/api";
import Modal from "../Modal";

const monthLabel = (value) => {
  const [year, month] = String(value || "").split("-");
  if (!year || !month) return "—";
  return `${month}/${year}`;
};

const formatMoney = (value) => `${Number(value || 0).toLocaleString("vi-VN")} đ`;

export default function InvoiceCreateAllModal({
  isOpen,
  onClose,
  month,
  onCreated,
}) {
  const [submitting, setSubmitting] = useState(false);
  const [loadingBoard, setLoadingBoard] = useState(false);
  const [board, setBoard] = useState(null);
  const [boardError, setBoardError] = useState("");
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (!isOpen || !month) return undefined;
    let cancelled = false;

    setLoadingBoard(true);
    setBoard(null);
    setBoardError("");
    setError("");
    setResult(null);

    api
      .get(`/invoice/board?billing_month=${month}`)
      .then((data) => {
        if (!cancelled) setBoard(data);
      })
      .catch((err) => {
        if (!cancelled) setBoardError(err?.message || "Không tải được dữ liệu tạm tính");
      })
      .finally(() => {
        if (!cancelled) setLoadingBoard(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen, month]);

  const drafts = (board?.items || []).filter(
    (item) => item.canCreate && !item.hasInvoice,
  );
  const pendingDrafts = drafts.filter((item) => (item.pending || []).length > 0);
  const draftTotal = Number(board?.summary?.draftTotal || 0);
  const canSubmit =
    !submitting &&
    !loadingBoard &&
    Boolean(board) &&
    !boardError &&
    drafts.length > 0;

  const handleSubmit = async () => {
    if (!canSubmit) return;
    setSubmitting(true);
    setError("");
    try {
      const data = await api.post("/invoice/generate-all", {
        billingMonth: month,
      });
      setResult(data);
      if (onCreated) await onCreated(month);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    setResult(null);
    setError("");
    setBoard(null);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Lập hóa đơn hàng loạt"
      description={`Xuất hóa đơn tháng ${monthLabel(month)} cho các phòng chưa có hóa đơn`}
      maxWidth="max-w-lg"
      bodyClassName="space-y-4 text-sm"
      footer={
        result ? (
          <div className="flex w-full items-center justify-end">
            <button
              type="button"
              onClick={handleClose}
              className="cursor-pointer rounded-md bg-neutral-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-neutral-200"
            >
              Đóng
            </button>
          </div>
        ) : (
          <div className="flex w-full items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={handleClose}
              disabled={submitting}
              className="cursor-pointer rounded-md border border-neutral-200 px-3.5 py-2 text-xs font-semibold text-neutral-600 transition hover:bg-neutral-50 disabled:opacity-50 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
            >
              Hủy
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={!canSubmit}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-neutral-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-neutral-200"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Đang tạo
                </>
              ) : (
                <>
                  <Receipt className="h-3.5 w-3.5" />
                  {drafts.length > 0
                    ? `Tạo ${drafts.length} hóa đơn`
                    : "Tạo tất cả"}
                </>
              )}
            </button>
          </div>
        )
      }
    >
      {result ? (
        <div className="space-y-3">
          <div className="flex items-start gap-2 rounded-md border border-[#98c379]/30 bg-[#98c379]/10 p-3 text-xs text-[#98c379]">
            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>
              Đã tạo {result.createdCount} hóa đơn, bỏ qua {result.skippedCount}{" "}
              phòng đã có và gửi {result.notifiedCount} thông báo tới khách thuê.
            </span>
          </div>

          {result.pending?.length > 0 && (
            <div className="space-y-1.5 rounded-md border border-[#e5c07b]/30 bg-[#e5c07b]/10 p-3 text-xs text-[#e5c07b]">
              <p className="flex items-center gap-1.5 font-semibold">
                <CircleAlert className="h-3.5 w-3.5 shrink-0" />
                {result.pendingCount || result.pending.length} phòng chưa có đủ
                chỉ số điện/nước tháng trước
              </p>
              {result.pending.map((item) => (
                <p key={item.roomName} className="pl-5">
                  · {item.roomName}:{" "}
                  {(item.pending || []).map((p) => p.message).join("; ")}
                </p>
              ))}
              <p className="pl-5 text-[11px] leading-relaxed opacity-90">
                Các phòng này vẫn được lập hóa đơn với tiền phòng + dịch vụ; khi
                bạn ghi chỉ số, hóa đơn (nếu khách chưa thanh toán) sẽ tự cộng
                thêm điện/nước.
              </p>
            </div>
          )}

          {result.failed?.length > 0 && (
            <div className="space-y-1.5 rounded-md border border-[#e06c75]/30 bg-[#e06c75]/10 p-3 text-xs text-[#e06c75]">
              <p className="flex items-center gap-1.5 font-semibold">
                <CircleAlert className="h-3.5 w-3.5 shrink-0" />
                {result.failed.length} phòng chưa tạo được
              </p>
              {result.failed.map((item) => (
                <p key={item.roomName} className="pl-5">
                  {item.roomName}: {item.error}
                </p>
              ))}
            </div>
          )}
        </div>
      ) : (
        <>
          {error && (
            <div className="flex items-start gap-2 rounded-md border border-[#e06c75]/30 bg-[#e06c75]/10 p-3 text-xs text-[#e06c75]">
              <CircleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {loadingBoard ? (
            <div className="flex items-center gap-2 rounded-md bg-neutral-50 p-4 text-xs text-neutral-600 dark:bg-neutral-800/60 dark:text-neutral-400">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Đang tính trước hóa đơn tháng {monthLabel(month)}...
            </div>
          ) : boardError ? (
            <div className="flex items-start gap-2 rounded-md border border-[#e06c75]/30 bg-[#e06c75]/10 p-3 text-xs text-[#e06c75]">
              <CircleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>{boardError}</span>
            </div>
          ) : board ? (
            <>
              <div className="space-y-1.5 rounded-md border border-[#61afef]/30 bg-[#61afef]/10 p-3 text-xs text-[#61afef]">
                <div className="flex justify-between">
                  <span>Phòng sẽ xuất hóa đơn:</span>
                  <b className="text-sm">{drafts.length} phòng</b>
                </div>
                <div className="flex justify-between">
                  <span>Tổng tạm tính:</span>
                  <b className="text-sm">{formatMoney(draftTotal)}</b>
                </div>
                <div className="flex justify-between">
                  <span>Kỳ hóa đơn:</span>
                  <b>Tháng {monthLabel(month)}</b>
                </div>
                <div className="flex justify-between">
                  <span>Chỉ số điện/nước lấy từ:</span>
                  <b>Tháng {monthLabel(board.readingMonth)}</b>
                </div>
              </div>

              {drafts.length === 0 ? (
                <p className="rounded-md border border-dashed border-neutral-200 p-3 text-xs text-neutral-600 dark:border-neutral-700 dark:text-neutral-400">
                  Tất cả phòng đang thuê đã được lập hóa đơn tháng này, không còn
                  phòng nào để tạo thêm.
                </p>
              ) : pendingDrafts.length > 0 ? (
                <div className="space-y-1.5 rounded-md border border-[#e5c07b]/30 bg-[#e5c07b]/10 p-3 text-xs text-[#e5c07b]">
                  <p className="flex items-center gap-1.5 font-semibold">
                    <CircleAlert className="h-3.5 w-3.5 shrink-0" />
                    {pendingDrafts.length} phòng chưa có đủ chỉ số tháng{" "}
                    {monthLabel(board.readingMonth)}
                  </p>
                  {pendingDrafts.slice(0, 5).map((item) => (
                    <p key={item.contractId} className="pl-5">
                      · {item.roomName}:{" "}
                      {(item.pending || []).map((p) => p.name).join(", ")}
                    </p>
                  ))}
                  {pendingDrafts.length > 5 && (
                    <p className="pl-5 opacity-80">
                      ... và {pendingDrafts.length - 5} phòng khác
                    </p>
                  )}
                  <p className="pl-5 text-[11px] leading-relaxed opacity-90">
                    Vẫn tạo được hóa đơn tạm tính (tiền phòng + dịch vụ). Khi ghi
                    chỉ số, hóa đơn chưa thanh toán sẽ tự cập nhật.
                  </p>
                </div>
              ) : null}

              <ul className="space-y-1 rounded-md bg-neutral-50 p-3 text-xs text-neutral-600 dark:bg-neutral-800/60 dark:text-neutral-400">
                <li>
                  · Tiền phòng và dịch vụ tính theo tháng {monthLabel(month)}.
                </li>
                <li>
                  · Điện/nước tính theo chỉ số tháng{" "}
                  {monthLabel(board.readingMonth)}.
                </li>
                <li>· Phòng đã có hóa đơn tháng này sẽ được bỏ qua.</li>
                <li>· Sau khi tạo, khách thuê nhận thông báo hóa đơn.</li>
              </ul>
            </>
          ) : (
            <p className="rounded-md border border-dashed border-neutral-200 p-3 text-xs text-neutral-600 dark:border-neutral-700 dark:text-neutral-400">
              Chưa có dữ liệu tạm tính.
            </p>
          )}
        </>
      )}
    </Modal>
  );
}
