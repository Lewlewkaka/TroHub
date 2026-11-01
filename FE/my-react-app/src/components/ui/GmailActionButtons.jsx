import React from "react";
import {
  CornerUpLeft,
  CornerUpRight,
  Smile,
  MessageSquare,
} from "lucide-react";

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
    </div>
  );
}
