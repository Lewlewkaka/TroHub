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
    colorClass: "text-emerald-600 dark:text-[#98c379]",
  },
  {
    id: 2,
    type: "contract",
    title: "Ký hợp đồng mới",
    description: "Khách thuê Trần Thị Mai đã ký HĐ phòng P.102 (12 tháng)",
    time: "45 phút trước",
    icon: FileSignature,
    colorClass: "text-blue-600 dark:text-[#61afef]",
  },
  {
    id: 3,
    type: "maintenance",
    title: "Yêu cầu sửa chữa",
    description: "P.203 báo hỏng vòi nước và cần thay bóng đèn",
    time: "3 giờ trước",
    icon: Wrench,
    colorClass: "text-amber-600 dark:text-[#e5c07b]",
  },
  {
    id: 4,
    type: "overdue",
    title: "Hóa đơn quá hạn",
    description: "P.301 quá hạn 3 ngày chưa đóng tiền phòng T8",
    time: "5 giờ trước",
    icon: AlertTriangle,
    colorClass: "text-rose-600 dark:text-[#e06c75]",
  },
  {
    id: 5,
    type: "meter",
    title: "Chỉ số điện nước",
    description: "Đã chốt xong chỉ số điện nước tháng 8 Khu Ninh Kiều 1",
    time: "Hôm qua",
    icon: Zap,
    colorClass: "text-purple-600 dark:text-[#c678dd]",
  },
];

export default function ActivityFeed({ activities = MOCK_ACTIVITIES }) {
  return (
    <div className="rounded-md bg-white dark:bg-neutral-900 p-6 shadow-sm border border-gray-100 dark:border-neutral-800 flex flex-col justify-between h-full">
      
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">Hoạt động gần đây</h2>
          <p className="text-xs text-gray-400 dark:text-gray-400">Nhật ký cập nhật hệ thống</p>
        </div>
        <Clock className="h-6 w-6 text-neutral-400 dark:text-neutral-300" strokeWidth={1.6} />
      </div>

      
      <div className="relative space-y-4 my-2">
        
        

        {activities.map((item) => {
          const IconComponent = item.icon;
          return (
            <div key={item.id} className="relative z-10 flex items-start gap-3.5 group">
              
              <IconComponent className={`h-5 w-5 shrink-0 mt-0.5 transition-transform duration-200 ${item.colorClass}`} strokeWidth={1.6} />

              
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

      
      <div className="mt-4 pt-3 border-t border-gray-50 dark:border-neutral-800 flex items-center justify-end">
        <button
          type="button"
          onClick={() => alert("Xem toàn bộ lịch sử hoạt động")}
          className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-[#61afef] hover:text-blue-700 dark:hover:text-[#8fc5f5] transition cursor-pointer"
        >
          Xem tất cả nhật ký <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}