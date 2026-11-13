import React, { useState } from "react";
import {
  Calendar,
  Bookmark,
  Share2,
  PhoneCall,
  MessageCircle,
  Check,
} from "lucide-react";
import useRoomShare from "./useRoomShare";

export default function GuestRoomActions({ supportPhone, onScrollToBooking }) {
  const [isSaved, setIsSaved] = useState(false);
  const { copiedLink, handleShare } = useRoomShare();

  return (
    <>
      <button
        type="button"
        onClick={onScrollToBooking}
        className="inline-flex items-center gap-2 px-4 py-2 rounded-md text-xs sm:text-sm font-semibold text-white bg-amber-600 hover:bg-amber-700 active:scale-[0.98] shadow-md shadow-amber-600/20 transition cursor-pointer dark:bg-[#e5c07b] dark:text-neutral-950 dark:hover:bg-[#e5c07b]/85"
      >
        <Calendar className="w-4 h-4" />
        <span>Đặt lịch xem</span>
      </button>

      <button
        type="button"
        onClick={() => setIsSaved(!isSaved)}
        className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs sm:text-sm font-medium border transition cursor-pointer ${
          isSaved
            ? "bg-rose-50 text-rose-600 border-rose-200 dark:bg-[#e06c75]/10 dark:text-[#e06c75] dark:border-[#e06c75]/25"
            : "bg-white dark:bg-neutral-800 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-neutral-700 hover:bg-gray-50 dark:hover:bg-neutral-700"
        }`}
      >
        <Bookmark
          className={`w-4 h-4 ${isSaved ? "fill-rose-500 text-rose-500 dark:fill-[#e06c75] dark:text-[#e06c75]" : ""}`}
        />
        <span>{isSaved ? "Đã lưu" : "Lưu phòng"}</span>
      </button>

      <button
        type="button"
        onClick={handleShare}
        className="relative inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs sm:text-sm font-medium border border-gray-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-neutral-700 transition cursor-pointer"
      >
        {copiedLink ? (
          <Check className="w-4 h-4 text-emerald-600 dark:text-[#98c379]" />
        ) : (
          <Share2 className="w-4 h-4" />
        )}
        <span>{copiedLink ? "Đã chép link!" : "Chia sẻ"}</span>
      </button>

      <a
        href={`tel:${supportPhone}`}
        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs sm:text-sm font-medium border border-gray-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-neutral-700 transition"
      >
        <PhoneCall className="w-4 h-4 text-emerald-600 dark:text-[#98c379]" />
        <span>Gọi tư vấn</span>
      </a>

      <a
        href={`https://zalo.me/${supportPhone}`}
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs sm:text-sm font-medium border border-blue-200 dark:border-[#61afef]/25 bg-blue-50 dark:bg-[#61afef]/10 text-blue-700 dark:text-[#61afef] hover:bg-blue-100 dark:hover:bg-[#61afef]/10 transition"
      >
        <MessageCircle className="w-4 h-4" />
        <span>Nhắn Zalo</span>
      </a>
    </>
  );
}
