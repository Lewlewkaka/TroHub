import { useState } from "react";
import { CheckCircle2, CircleAlert, LogOut } from "lucide-react";
import Modal from "../Modal";
import api from "../../util/api";

const fmtMoney = (value) => `${Number(value || 0).toLocaleString("vi-VN")} đ`;

export default function TenantCancelRoomModal({
  isOpen,
  onClose,
  contract,
  unpaidInvoices = [],
  onCancelled,
}) {
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);

  const isMainTenant = contract?.isMainTenant !== false;
  const roomName = contract?.room?.name || "phòng";
  const houseName = contract?.house?.name || "nhà trọ";
  const unpaidAmount = unpaidInvoices.reduce(
    (total, invoice) =>
      total +
      Number(invoice.totalAmount || 0) -
      Number(invoice.amountPaid || 0),
    0,
  );

  const close = () => {
    const finished = result;
    setAgreed(false);
    setError("");
    setResult(null);
    onClose?.();
    if (finished) onCancelled?.(finished);
  };

  const handleConfirm = async () => {
    setError("");
    setSubmitting(true);
    try {
      const endpoint = isMainTenant ? "/contract/me/terminate" : "/contract/me/leave";
      const response = await api.patch(endpoint);
      setResult(response);
    } catch (err) {
      setError(
        err.message ||
          (isMainTenant
            ? "Không hủy được phòng, thử lại nhé!"
            : "Không rời phòng được, thử lại nhé!"),
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => {
        if (!submitting) close();
      }}
      title={isMainTenant ? "Hủy thuê phòng" : "Rời phòng"}
      description={`Phòng ${roomName} — ${houseName}`}
      maxWidth="max-w-lg"
      footer={
        result ? (
          <button
            type="button"
            onClick={close}
            className="cursor-pointer rounded-md bg-neutral-900 px-5 py-2 text-xs font-semibold text-white transition hover:bg-neutral-800 dark:border dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100 dark:hover:bg-neutral-700"
          >
            Đóng
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={close}
              disabled={submitting}
              className="cursor-pointer rounded-md px-4 py-2 text-xs font-semibold text-neutral-600 transition hover:bg-neutral-100 disabled:opacity-50 dark:text-neutral-400 dark:hover:bg-neutral-800"
            >
              Giữ lại
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              disabled={!agreed || submitting}
              className="cursor-pointer rounded-md bg-[#e06c75] px-5 py-2 text-xs font-semibold text-neutral-950 shadow-md transition hover:bg-[#e06c75]/85 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting
                ? "Đang xử lý..."
                : isMainTenant
                  ? "Xác nhận hủy phòng"
                  : "Xác nhận rời phòng"}
            </button>
          </>
        )
      }
    >
      {result ? (
        <div className="space-y-3">
          <div className="flex flex-col items-center gap-3 py-4 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#98c379]/15">
              <CheckCircle2 className="h-7 w-7 text-[#98c379]" />
            </div>
            <p className="text-base font-bold text-neutral-900 dark:text-white">
              {isMainTenant
                ? "Đã hủy thuê phòng thành công"
                : "Đã rời phòng thành công"}
            </p>
            <p className="text-xs text-neutral-600 dark:text-neutral-400">
              {isMainTenant
                ? `Phòng ${result.roomName} (${result.houseName}) đã được trả lại. Chủ trọ và các thành viên đã nhận được thông báo.`
                : `Bạn đã rời khỏi phòng ${result.roomName} (${result.houseName}). Chủ trọ và những người ở lại đã nhận được thông báo.`}
            </p>
          </div>
          {result.unpaidCount > 0 && (
            <div className="rounded-md border border-[#e5c07b]/30 bg-[#e5c07b]/10 p-3 text-xs text-[#b8860b] dark:text-[#e5c07b]">
              Bạn còn {result.unpaidCount} hoá đơn chưa thanh toán (
              {fmtMoney(result.unpaidAmount)}). Vui lòng tất toán với chủ trọ.
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {error && (
            <div className="flex items-start gap-2 rounded-md border border-[#e06c75]/30 bg-[#e06c75]/10 p-3 text-xs text-[#e06c75]">
              <CircleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex items-start gap-2 rounded-md border border-[#e06c75]/30 bg-[#e06c75]/10 p-3 text-xs text-[#e06c75]">
            <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              {isMainTenant
                ? "Sau khi xác nhận, hợp đồng sẽ kết thúc và áp dụng cho tất cả thành viên đang ở."
                : "Sau khi xác nhận, bạn sẽ rời khỏi hợp đồng phòng này. Hợp đồng của người thuê chính và các thành viên khác vẫn tiếp tục hiệu lực."}
            </span>
          </div>

          <div className="space-y-1.5 rounded-md bg-neutral-50 p-3 text-xs dark:bg-neutral-800/60">
            <div className="flex justify-between gap-3">
              <span className="text-neutral-600 dark:text-neutral-400">
                Tiền cọc ban đầu:
              </span>
              <b className="text-neutral-900 dark:text-white">
                {fmtMoney(contract?.deposit)}
              </b>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-neutral-600 dark:text-neutral-400">
                Hoá đơn chưa thanh toán:
              </span>
              <b
                className={
                  unpaidInvoices.length > 0
                    ? "text-[#e06c75]"
                    : "text-neutral-900 dark:text-white"
                }
              >
                {unpaidInvoices.length > 0
                  ? `${unpaidInvoices.length} hoá đơn (${fmtMoney(unpaidAmount)})`
                  : "Không có"}
              </b>
            </div>
          </div>

          <p className="text-[11px] leading-relaxed text-neutral-600 dark:text-neutral-400">
            Tiền cọc sẽ được chủ trọ quyết toán sau khi kiểm tra phòng và công nợ.
            Các hoá đơn cũ vẫn được giữ lại để đối soát.
          </p>

          <label className="flex cursor-pointer items-start gap-2 text-xs text-neutral-700 dark:text-neutral-300">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(event) => setAgreed(event.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-neutral-300 accent-[#e06c75]"
            />
            <span>
              {isMainTenant
                ? "Tôi đã đọc và đồng ý hủy thuê phòng, đồng thời sẽ bàn giao phòng và tất toán công nợ với chủ trọ."
                : "Tôi đã đọc và đồng ý rời khỏi phòng này. Hoá đơn chung và tiền cọc sẽ do người thuê chính và chủ trọ quyết toán."}
            </span>
          </label>

          <div className="flex items-center gap-1.5 text-[11px] text-neutral-500 dark:text-neutral-500">
            <LogOut className="h-3.5 w-3.5" />
            {isMainTenant
              ? "Chủ trọ và các thành viên đang ở sẽ nhận được thông báo ngay sau khi bạn xác nhận."
              : "Chủ trọ và những người ở lại sẽ nhận được thông báo ngay sau khi bạn xác nhận."}
          </div>
        </div>
      )}
    </Modal>
  );
}
