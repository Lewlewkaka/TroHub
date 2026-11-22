import { Printer } from "lucide-react";
import Modal from "../Modal";
import PortalContractDocument from "./PortalContractDocument";

export default function PortalContractModal({
  isOpen,
  onClose,
  contract,
  tenantName,
  tenantPhone,
}) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Chi tiết hợp đồng"
      description={
        contract
          ? `${contract.id} · Phòng ${contract.roomNumber} - ${contract.houseName}`
          : "Chưa có hợp đồng đang hiệu lực"
      }
      maxWidth="max-w-4xl"
      bodyClassName="text-sm"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md px-4 py-2 text-xs font-semibold text-neutral-600 transition hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800"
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
      {contract ? (
        <PortalContractDocument
          contract={contract}
          tenantName={tenantName}
          tenantPhone={tenantPhone}
        />
      ) : (
        <p className="rounded-md border border-neutral-200 bg-neutral-50 px-4 py-6 text-center text-sm text-neutral-600 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400">
          Tài khoản của bạn chưa có hợp đồng thuê đang hiệu lực.
        </p>
      )}
    </Modal>
  );
}
