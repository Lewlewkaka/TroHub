import React from "react";
import { ShieldCheck, EyeOff, UserCheck, Share2, Check } from "lucide-react";
import useRoomShare from "./useRoomShare";

export default function AdminRoomActions({ room, supportPhone }) {
  const { copiedLink, handleShare } = useRoomShare();

  return (
    <>
      <button
        type="button"
        onClick={() => alert("Tin đăng phòng đã được phê duyệt hợp lệ!")}
        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs sm:text-sm font-semibold text-white bg-neutral-900 hover:bg-neutral-800 active:scale-[0.98] transition dark:border dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100 dark:hover:bg-neutral-700 cursor-pointer"
      >
        <ShieldCheck className="w-4 h-4" />
        <span>Duyệt tin</span>
      </button>

      <button
        type="button"
        onClick={() =>
          alert("Đã tạm khóa / ẩn bài đăng này khỏi hệ thống tìm kiếm.")
        }
        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs sm:text-sm font-medium border border-[#e06c75]/30 dark:border-[#e06c75]/25 bg-[#e06c75]/10 text-[#e06c75] hover:bg-[#e06c75]/20 transition cursor-pointer"
      >
        <EyeOff className="w-4 h-4" />
        <span>Ẩn bài đăng</span>
      </button>

      <button
        type="button"
        onClick={() =>
          alert(
            `Chủ trọ: ${room?.house?.name || "Nguyễn Văn A"} - SĐT: ${supportPhone}`,
          )
        }
        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs sm:text-sm font-medium border border-gray-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-neutral-700 transition cursor-pointer"
      >
        <UserCheck className="w-4 h-4 text-[#61afef]" />
        <span>Xem chủ nhà</span>
      </button>

      <button
        type="button"
        onClick={handleShare}
        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs sm:text-sm font-medium border border-gray-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-neutral-700 transition cursor-pointer"
      >
        {copiedLink ? (
          <Check className="w-4 h-4 text-[#98c379]" />
        ) : (
          <Share2 className="w-4 h-4" />
        )}
        <span>{copiedLink ? "Đã chép link!" : "Chia sẻ"}</span>
      </button>
    </>
  );
}
