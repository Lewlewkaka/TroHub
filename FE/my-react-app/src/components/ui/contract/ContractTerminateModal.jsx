import { useState } from "react";
import { Calculator, CircleAlert } from "lucide-react";
import Modal from "../Modal";
import api from "../../util/api";

export default function ContractTerminateModal({
  isOpen,
  onClose,
  contract,
  onTerminated,
}) {
  const [utilityDebt, setUtilityDebt] = useState("0");
  const [damageFee, setDamageFee] = useState("0");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!contract) return null;

  const refund =
    contract.deposit - Number(utilityDebt || 0) - Number(damageFee || 0);

  const handleConfirm = async () => {
    setError("");
    setSubmitting(true);
    try {
      const result = await api.patch(`/contract/${contract.id}/terminate`);
      onTerminated(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Thanh lý hợp đồng - Phòng ${contract.room}`}
      maxWidth="max-w-lg"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-md px-4 py-2 text-xs font-semibold text-gray-600 transition hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-neutral-800"
          >
            Hủy
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={submitting}
            className="cursor-pointer rounded-md bg-[#e06c75] px-5 py-2 text-xs font-semibold text-neutral-950 shadow-md transition hover:bg-[#e06c75]/85 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? "Đang xử lý..." : "Xác nhận thanh lý"}
          </button>
        </>
      }
    >
      <div className="space-y-4">
        {error && (
          <div className="flex items-start gap-2 rounded-md border border-[#e06c75]/30 bg-[#e06c75]/10 p-3 text-xs text-[#e06c75]">
            <CircleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="space-y-1 rounded-md bg-gray-50 p-3 text-xs dark:bg-neutral-800/60">
          <div className="flex justify-between">
            <span className="text-gray-600 dark:text-gray-500">Khách thuê:</span>
            <b className="text-gray-900 dark:text-white">{contract.tenant}</b>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600 dark:text-gray-500">
              Tiền cọc ban đầu:
            </span>
            <b className="text-[#61afef]">
              {contract.deposit.toLocaleString("vi-VN")} đ
            </b>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-gray-700 dark:text-gray-300">
            Khấu trừ tiền điện nước còn nợ (VNĐ)
          </label>
          <input
            type="number"
            value={utilityDebt}
            onChange={(event) => setUtilityDebt(event.target.value)}
            className="w-full rounded-md border border-gray-200 bg-gray-50 px-3.5 py-2 text-xs outline-none focus:border-[#61afef] dark:border-neutral-700 dark:bg-neutral-800 dark:text-gray-100"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-gray-700 dark:text-gray-300">
            Khấu trừ hư hỏng thiết bị (nếu có)
          </label>
          <input
            type="number"
            value={damageFee}
            onChange={(event) => setDamageFee(event.target.value)}
            className="w-full rounded-md border border-gray-200 bg-gray-50 px-3.5 py-2 text-xs outline-none focus:border-[#61afef] dark:border-neutral-700 dark:bg-neutral-800 dark:text-gray-100"
          />
        </div>

        <div className="rounded-md border border-[#98c379]/30 bg-[#98c379]/10 p-4 text-xs">
          <div className="flex items-center justify-between text-[#98c379]">
            <span className="flex items-center gap-1 font-semibold">
              <Calculator className="h-4 w-4" /> Số tiền thực tế hoàn trả cho
              khách:
            </span>
            <b className="text-base font-extrabold">
              {refund > 0 ? refund.toLocaleString("vi-VN") : 0} đ
            </b>
          </div>
        </div>

        <p className="text-[11px] text-gray-500 dark:text-neutral-400">
          Thanh lý sẽ kết thúc hợp đồng và chuyển phòng về trạng thái trống. Các
          hoá đơn cũ vẫn được giữ lại để đối soát công nợ.
        </p>
      </div>
    </Modal>
  );
}
