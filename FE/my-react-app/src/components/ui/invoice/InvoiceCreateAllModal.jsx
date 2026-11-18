import { useState } from "react";
import { CheckCircle2, CircleAlert, Loader2, Receipt } from "lucide-react";
import api from "../../util/api";
import Modal from "../Modal";

const monthLabel = (value) => {
  const [year, month] = String(value || "").split("-");
  return `tháng ${Number(month)}/${year}`;
};

export default function InvoiceCreateAllModal({
  isOpen,
  onClose,
  month,
  onCreated,
}) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const handleSubmit = async () => {
    setSubmitting(true);
    setError("");
    try {
      const data = await api.post("/invoice/generate-all", {
        billingMonth: month,
      });
      setResult(data);
      if (onCreated) onCreated(month);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    setResult(null);
    setError("");
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Tạo hoá đơn hàng tháng"
      description={`Tạo hoá đơn ${monthLabel(month)} cho tất cả phòng đang thuê`}
      maxWidth="max-w-md"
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
              disabled={submitting}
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
                  Tạo tất cả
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
              Đã tạo {result.createdCount} hoá đơn, bỏ qua{" "}
              {result.skippedCount} phòng đã có và gửi {result.notifiedCount}{" "}
              thông báo tới khách thuê.
            </span>
          </div>

          {result.failed.length > 0 && (
            <div className="space-y-1.5 rounded-md border border-[#e06c75]/30 bg-[#e06c75]/10 p-3 text-xs text-[#e06c75]">
              <p className="flex items-center gap-1.5 font-semibold">
                <CircleAlert className="h-3.5 w-3.5" />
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

          <p className="leading-relaxed text-neutral-700 dark:text-neutral-300">
            Hệ thống sẽ tạo hoá đơn {monthLabel(month)} cho mọi phòng đang có hợp
            đồng hiệu lực, tự cộng tiền phòng, điện nước theo chỉ số, dịch vụ mặc
            định và dịch vụ khách đã đăng ký.
          </p>

          <ul className="space-y-1 rounded-md bg-neutral-50 p-3 text-xs text-neutral-600 dark:bg-neutral-800/60 dark:text-neutral-400">
            <li>· Phòng đã có hoá đơn tháng này sẽ được bỏ qua.</li>
            <li>· Sau khi tạo, khách thuê nhận thông báo hoá đơn.</li>
            <li>· Bạn nhận thông báo tổng kết khi hoàn tất.</li>
          </ul>
        </>
      )}
    </Modal>
  );
}
