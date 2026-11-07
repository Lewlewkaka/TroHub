import React from "react";
import {
  CreditCard,
  FileSignature,
  Wrench,
  AlertTriangle,
  Zap,
  Clock,
  ArrowRight,
} from "lucide-react";

const MOCK_ACTIVITIES = [
  {
    id: 1,
    type: "payment",
    title: "Thanh toán thành công",
    description: "P.201 (Nguyễn Văn An) đã thanh toán 2.800.000 đ",
    time: "10 phút trước",
    icon: CreditCard,
    // Chỉ chứa class màu: Nền 10% - Chữ Light 600 / Dark 400 - Viền ring mờ 20%
    colorClass: "text-emerald-500 dark:text-emerald-400",
  },
  {
    id: 2,
    type: "contract",
    title: "Ký hợp đồng mới",
    description: "Khách thuê Trần Thị Mai đã ký HĐ phòng P.102 (12 tháng)",
    time: "45 phút trước",
    icon: FileSignature,
    colorClass: "text-blue-500 dark:text-blue-400",
  },
  {
    id: 3,
    type: "maintenance",
    title: "Yêu cầu sửa chữa",
    description: "P.203 báo hỏng vòi nước và cần thay bóng đèn",
    time: "3 giờ trước",
    icon: Wrench,
    colorClass: "text-amber-500 dark:text-amber-400",
  },
  {
    id: 4,
    type: "overdue",
    title: "Hóa đơn quá hạn",
    description: "P.301 quá hạn 3 ngày chưa đóng tiền phòng T8",
    time: "5 giờ trước",
    icon: AlertTriangle,
    colorClass: "text-rose-500 dark:text-rose-400",
  },
  {
    id: 5,
    type: "meter",
    title: "Chỉ số điện nước",
    description: "Đã chốt xong chỉ số điện nước tháng 8 Khu Ninh Kiều 1",
    time: "Hôm qua",
    icon: Zap,
    colorClass: "text-purple-500 dark:text-purple-400",
  },
];

export default function ActivityFeed({ activities = MOCK_ACTIVITIES }) {
  return (
    <div className="rounded-2xl bg-white dark:bg-neutral-900 p-6 shadow-sm border border-gray-100 dark:border-neutral-800 hover:scale-105 hover:shadow-gray-200/80 dark:hover:shadow-black/40 transition-all duration-300 ease-out flex flex-col justify-between h-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">Hoạt động gần đây</h2>
          <p className="text-xs text-gray-400 dark:text-gray-400">Nhật ký cập nhật hệ thống</p>
        </div>
        <Clock className="h-6 w-6 text-neutral-400 dark:text-neutral-300" strokeWidth={1.6} />
      </div>

      {/* Timeline List */}
      <div className="relative space-y-4 my-2">
        {/* Timeline vertical track */}
        {/* <div className="absolute left-[17px] top-2 bottom-2 w-[2px]" /> */}

        {activities.map((item) => {
          const IconComponent = item.icon;
          return (
            <div key={item.id} className="relative z-10 flex items-start gap-3.5 group">
              {/* Icon avatar - Xóa border cứng, bo tròn hoàn toàn rounded-full */}
              <IconComponent className={`h-5 w-5 shrink-0 mt-0.5 group-hover:scale-110 transition-transform duration-200 ${item.colorClass}`} strokeWidth={1.6} />

              {/* Text info */}
              <div className="flex-1 min-w-0 pt-0.5">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-gray-900 dark:text-gray-200 truncate">
                    {item.title}
                  </span>
                  <span className="text-[10px] text-gray-400 dark:text-gray-500 shrink-0">{item.time}</span>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 leading-relaxed line-clamp-2">
                  {item.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer */}
      <div className="mt-4 pt-3 border-t border-gray-50 dark:border-neutral-800 flex items-center justify-end">
        <button
          type="button"
          onClick={() => alert("Xem toàn bộ lịch sử hoạt động")}
          className="inline-flex items-center gap-1 text-xs font-semibold text-blue-500 dark:text-white hover:text-blue-700 dark:hover:text-neutral-400 transition cursor-pointer"
        >
          Xem tất cả nhật ký <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}