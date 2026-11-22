import { ClipboardList, FileText, Wrench } from "lucide-react";
import PortalActionCard from "./PortalActionCard";

export default function PortalActions({
  onOpenContract,
  onOpenIssue,
  onOpenServices,
  hasContract,
}) {
  return (
    <section className="mt-8">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-neutral-950 dark:text-white">
          Thao tác nhanh
        </h2>
        <span className="text-[11px] text-neutral-600 dark:text-neutral-500">
          3 chức năng khả dụng
        </span>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-3">
        <PortalActionCard
          icon={FileText}
          title="Hợp đồng thuê phòng"
          description="Xem thông tin phòng, các bên liên quan, tài chính, thời hạn và nội quy nhà trọ."
          cta="Xem hợp đồng"
          onClick={onOpenContract}
          disabled={!hasContract}
        />
        <PortalActionCard
          icon={ClipboardList}
          title="Đăng ký dịch vụ"
          description="Chọn dịch vụ thêm như gửi xe, dọn phòng, bảo trì cho từng tháng trước khi lập hoá đơn."
          cta="Quản lý dịch vụ"
          onClick={onOpenServices}
        />
        <PortalActionCard
          icon={Wrench}
          title="Báo sự cố / Góp ý"
          description="Gửi thông tin hư hỏng, sự cố kỹ thuật hoặc phản hồi trực tiếp tới chủ trọ."
          cta="Gửi yêu cầu"
          onClick={onOpenIssue}
        />
      </div>
    </section>
  );
}
