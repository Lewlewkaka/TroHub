import { Building2, Calendar, CheckCircle2, Receipt } from "lucide-react";
import PortalStatCard from "./PortalStatCard";

const invoiceBadge = (invoice) => {
  if (!invoice) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-neutral-200 bg-neutral-100 px-2 py-0.5 text-[10px] font-medium text-neutral-600 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-300">
        Chờ xuất HĐ
      </span>
    );
  }

  if (invoice.status === "PAID") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-[#98c379]/30 bg-[#98c379]/10 px-2 py-0.5 text-[10px] font-semibold text-[#98c379]">
        <CheckCircle2 className="h-3 w-3" />
        Đã thanh toán
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-[#e5c07b]/30 bg-[#e5c07b]/10 px-2 py-0.5 text-[10px] font-semibold text-[#e5c07b]">
      Chưa thanh toán
    </span>
  );
};

export default function PortalStats({ contract }) {
  const invoice = contract?.latestInvoice;

  return (
    <section className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
      <PortalStatCard
        icon={Building2}
        label="Phòng đang thuê"
        value={contract?.roomNumber || "—"}
        hint={contract?.houseName || "—"}
      />
      <PortalStatCard
        icon={Receipt}
        label="Hóa đơn tháng này"
        value={
          invoice?.totalAmount
            ? `${Number(invoice.totalAmount).toLocaleString("vi-VN")} đ`
            : contract?.financial?.price || "—"
        }
        hint={
          invoice?.billingMonth
            ? `Kỳ tháng ${invoice.billingMonth}`
            : "Tiền phòng hàng tháng"
        }
        badge={invoiceBadge(invoice)}
      />
      <PortalStatCard
        icon={Calendar}
        label="Thời hạn hợp đồng"
        value={
          contract?.duration?.startDate && contract?.duration?.endDate
            ? `${contract.duration.startDate} — ${contract.duration.endDate}`
            : "—"
        }
        hint={contract?.status || "Chưa có hợp đồng"}
      />
    </section>
  );
}
