import React from "react";
import {
  ChevronDown,
  Paperclip,
  Link2,
  Smile,
  Folder,
  Image as ImageIcon,
  Lock,
  PenTool,
  Clock,
  MoreVertical,
  Trash2,
  Loader2,
} from "lucide-react";

const iconButton =
  "p-1.5 text-neutral-600 dark:text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-200 hover:bg-neutral-200/60 dark:hover:bg-neutral-800 rounded-full transition";

export default function GmailReplyActionBar({
  showFormatting,
  onToggleFormatting,
  onSendClick,
  onDiscard,
  isSubmitting,
  canSend,
}) {
  return (
    <div className="flex items-center justify-between px-4 py-2.5 border-t border-neutral-100 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-900/50">
      <div className="flex flex-wrap items-center gap-1.5">
        <div className="inline-flex rounded-full bg-[#0b57d0] text-white shadow-xs hover:bg-[#0842a0] transition">
          <button
            type="button"
            onClick={onSendClick}
            disabled={isSubmitting || !canSend}
            className="px-4 py-1.5 text-xs font-medium flex items-center gap-1.5 disabled:opacity-50"
          >
            {isSubmitting ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : null}
            <span>Gửi</span>
          </button>
          <span className="w-px bg-[#61afef]/40 my-1" />
          <button
            type="button"
            title="Tùy chọn gửi khác"
            className="px-2 py-1.5 hover:bg-[#61afef]/40 rounded-r-full transition"
          >
            <ChevronDown className="w-3 h-3" />
          </button>
        </div>

        <button
          type="button"
          onClick={onToggleFormatting}
          title="Tùy chọn định dạng"
          className={`p-1.5 rounded-full hover:bg-neutral-200/70 dark:hover:bg-neutral-800 transition ${
            showFormatting ? "bg-neutral-200/70 dark:bg-neutral-800" : ""
          }`}
        >
          <span className="font-serif font-bold text-xs text-neutral-700 dark:text-neutral-300">
            Aa
          </span>
        </button>

        <button type="button" title="Đính kèm tệp" className={iconButton}>
          <Paperclip className="w-4 h-4" />
        </button>

        <button type="button" title="Chèn liên kết" className={iconButton}>
          <Link2 className="w-4 h-4" />
        </button>

        <button
          type="button"
          title="Chèn biểu tượng cảm xúc"
          className={iconButton}
        >
          <Smile className="w-4 h-4" />
        </button>

        <button type="button" title="Chèn tệp từ Drive" className={iconButton}>
          <Folder className="w-4 h-4" />
        </button>

        <button type="button" title="Chèn ảnh" className={iconButton}>
          <ImageIcon className="w-4 h-4" />
        </button>

        <button
          type="button"
          title="Bật/tắt chế độ bảo mật"
          className={iconButton}
        >
          <Lock className="w-4 h-4" />
        </button>

        <button type="button" title="Chèn chữ ký" className={iconButton}>
          <PenTool className="w-4 h-4" />
        </button>

        <button type="button" title="Gửi theo lịch biểu" className={iconButton}>
          <Clock className="w-4 h-4" />
        </button>

        <button type="button" title="Tùy chọn khác" className={iconButton}>
          <MoreVertical className="w-4 h-4" />
        </button>
      </div>

      <button
        type="button"
        onClick={onDiscard}
        title="Hủy thư nháp"
        className="p-2 text-neutral-600 dark:text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-200 hover:bg-neutral-200/60 dark:hover:bg-neutral-800 rounded-full transition"
      >
        <Trash2 className="w-4 h-4" />
      </button>
    </div>
  );
}
