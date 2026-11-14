import { Headset } from "lucide-react";

export default function TicketEmptyState() {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center rounded-md bg-white dark:bg-neutral-900 border border-gray-100 dark:border-neutral-800">
      <Headset className="w-12 h-12 text-gray-300 mb-3 dark:text-neutral-600" />
      <h3 className="text-base font-bold text-gray-800 dark:text-gray-200">
        Không có yêu cầu nào
      </h3>
      <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">
        Thử đổi tab trạng thái, bộ lọc nguồn hoặc từ khóa tìm kiếm
      </p>
    </div>
  );
}
