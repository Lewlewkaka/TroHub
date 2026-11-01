import React from "react";
import { CornerUpLeft, CornerUpRight, Smile, MessageSquare } from "lucide-react";

export default function GmailActionButtons({ onReply, onForward, onShare }) {
  return (
    <div className="flex flex-wrap items-center gap-2.5 pt-6 pl-13">
      {/* Nút Trả lời */}
      <button
        type="button"
        onClick={onReply}
        className="inline-flex items-center gap-2 rounded-full border border-neutral-300 bg-white px-5 py-2 text-xs font-medium text-neutral-700 shadow-2xs hover:bg-neutral-50 hover:shadow-xs active:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-850 dark:text-neutral-200 dark:hover:bg-neutral-800 transition"
      >
        <CornerUpLeft className="w-3.5 h-3.5 text-neutral-600 dark:text-neutral-400" />
        <span>Trả lời</span>
      </button>

      {/* Nút Chuyển tiếp */}
      <button
        type="button"
        onClick={onForward}
        className="inline-flex items-center gap-2 rounded-full border border-neutral-300 bg-white px-5 py-2 text-xs font-medium text-neutral-700 shadow-2xs hover:bg-neutral-50 hover:shadow-xs active:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-850 dark:text-neutral-200 dark:hover:bg-neutral-800 transition"
      >
        <CornerUpRight className="w-3.5 h-3.5 text-neutral-600 dark:text-neutral-400" />
        <span>Chuyển tiếp</span>
      </button>

      {/* Nút Phản ứng Emoji */}
      <button
        type="button"
        title="Thêm phản ứng"
        className="inline-flex items-center justify-center h-8.5 w-8.5 rounded-full border border-neutral-300 bg-white text-neutral-700 shadow-2xs hover:bg-neutral-50 active:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-850 dark:text-neutral-200 dark:hover:bg-neutral-800 transition"
      >
        <Smile className="w-4 h-4 text-neutral-600 dark:text-neutral-400" />
      </button>

      {/* Nút Chia sẻ trong cuộc trò chuyện (kèm badge Mới) */}
      <button
        type="button"
        onClick={onShare}
        className="relative inline-flex items-center gap-2 rounded-full border border-neutral-300 bg-white px-4 py-2 text-xs font-medium text-neutral-700 shadow-2xs hover:bg-neutral-50 active:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-850 dark:text-neutral-200 dark:hover:bg-neutral-800 transition"
      >
        <MessageSquare className="w-3.5 h-3.5 text-neutral-600 dark:text-neutral-400" />
        <span>Chia sẻ trong cuộc trò chuyện</span>
        <span className="rounded-full bg-blue-600 px-1.5 py-0.5 text-[9px] font-semibold text-white leading-none">
          Mới
        </span>
      </button>
    </div>
  );
}
