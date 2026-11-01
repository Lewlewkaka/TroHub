import React, { useState, useRef, useEffect } from "react";
import {
  CornerUpLeft,
  ChevronDown,
  ExternalLink,
  Undo,
  Redo,
  Bold,
  Italic,
  Underline,
  AlignLeft,
  List,
  ListOrdered,
  Quote,
  Strikethrough,
  RemoveFormatting,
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

export default function GmailReplyComposer({
  recipientEmail = "user@student.ctu.edu.vn",
  senderName = "Tôi",
  senderAvatar,
  avatarBg = "bg-[#c0392b]",
  onSend,
  onDiscard,
  isSubmitting = false,
}) {
  const [content, setContent] = useState("");
  const [showFormatting, setShowFormatting] = useState(true);
  const [showTrimmed, setShowTrimmed] = useState(false);
  const textareaRef = useRef(null);

  const initial = (senderName || "L").trim().charAt(0).toUpperCase();

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  }, []);

  const handleKeyDown = (e) => {
    if (e.ctrlKey && e.key === "Enter") {
      e.preventDefault();
      if (content.trim() && !isSubmitting) {
        onSend(content.trim());
      }
    }
  };

  const handleSendClick = () => {
    if (content.trim() && !isSubmitting) {
      onSend(content.trim());
    }
  };

  return (
    <div className="flex items-start gap-3 pt-4">
      {/* Cột trái: Avatar của người trả lời */}
      {senderAvatar ? (
        <img
          src={senderAvatar}
          alt={senderName}
          className="h-10 w-10 shrink-0 rounded-full object-cover shadow-xs bg-neutral-100 dark:bg-neutral-800"
        />
      ) : (
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-base font-semibold text-white shadow-xs ${avatarBg}`}
        >
          {initial}
        </div>
      )}

      {/* Cột phải: Toàn bộ Khung Soạn Thảo của Gmail */}
      <div className="flex-1 rounded-2xl border border-neutral-300 bg-white shadow-xs dark:border-neutral-700 dark:bg-neutral-900 overflow-hidden">
        {/* HEADER CỦA KHUNG TRẢ LỜI */}
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-neutral-100 dark:border-neutral-800">
          <div className="flex items-center gap-1.5 text-xs text-neutral-600 dark:text-neutral-300">
            <button
              type="button"
              className="flex items-center gap-0.5 hover:bg-neutral-100 dark:hover:bg-neutral-800 p-1 rounded transition text-neutral-600 dark:text-neutral-400"
            >
              <CornerUpLeft className="w-3.5 h-3.5" />
              <ChevronDown className="w-2.5 h-2.5" />
            </button>
            <span className="font-medium text-neutral-800 dark:text-neutral-200">
              {recipientEmail}
            </span>
          </div>

          <button
            type="button"
            title="Mở rộng cửa sổ"
            className="p-1 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 rounded hover:bg-neutral-100 dark:hover:bg-neutral-800 transition"
          >
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* NỘI DUNG SOẠN THẢO */}
        <div className="p-4 space-y-2">
          {/* Nút 3 chấm (Trimmed content) */}
          <div>
            <button
              type="button"
              onClick={() => setShowTrimmed(!showTrimmed)}
              title="Hiện nội dung được cắt bớt"
              className="inline-flex items-center justify-center rounded-sm bg-neutral-200/80 px-2 py-0.5 text-xs font-bold text-neutral-600 hover:bg-neutral-300 dark:bg-neutral-800 dark:text-neutral-400 dark:hover:bg-neutral-700 tracking-wider"
            >
              ...
            </button>
            {showTrimmed && (
              <div className="mt-2 pl-3 border-l-2 border-neutral-300 text-xs text-neutral-500 italic">
                Trích dẫn nội dung yêu cầu gốc từ người gửi...
              </div>
            )}
          </div>

          <textarea
            ref={textareaRef}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onKeyDown={handleKeyDown}
            rows={6}
            placeholder=""
            className="w-full resize-y border-none p-0 text-sm leading-relaxed text-neutral-800 placeholder-neutral-400 focus:outline-none focus:ring-0 dark:bg-neutral-900 dark:text-neutral-100"
          />
        </div>

        {/* THANH CÔNG CỤ ĐỊNH DẠNG (FORMATTING TOOLBAR) */}
        {showFormatting && (
          <div className="mx-4 mb-2 inline-flex flex-wrap items-center gap-1 rounded-full bg-[#edf2fa] px-3 py-1 text-xs text-neutral-700 shadow-2xs dark:bg-neutral-800 dark:text-neutral-300">
            <button
              type="button"
              title="Hoàn tác"
              className="p-1 hover:bg-neutral-200/60 dark:hover:bg-neutral-700 rounded transition"
            >
              <Undo className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              title="Làm lại"
              className="p-1 hover:bg-neutral-200/60 dark:hover:bg-neutral-700 rounded transition"
            >
              <Redo className="w-3.5 h-3.5" />
            </button>

            <span className="h-3.5 w-px bg-neutral-300 dark:bg-neutral-700 mx-0.5" />

            <button
              type="button"
              className="flex items-center gap-1 px-1.5 py-0.5 hover:bg-neutral-200/60 dark:hover:bg-neutral-700 rounded text-[11px] font-sans"
            >
              <span>Sans Serif</span>
              <ChevronDown className="w-2.5 h-2.5" />
            </button>

            <button
              type="button"
              className="flex items-center gap-0.5 px-1 py-0.5 hover:bg-neutral-200/60 dark:hover:bg-neutral-700 rounded text-[11px] font-bold"
            >
              <span>TT</span>
              <ChevronDown className="w-2.5 h-2.5" />
            </button>

            <span className="h-3.5 w-px bg-neutral-300 dark:bg-neutral-700 mx-0.5" />

            <button
              type="button"
              title="In đậm (Ctrl+B)"
              className="p-1 hover:bg-neutral-200/60 dark:hover:bg-neutral-700 rounded font-bold"
            >
              <Bold className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              title="In nghiêng (Ctrl+I)"
              className="p-1 hover:bg-neutral-200/60 dark:hover:bg-neutral-700 rounded italic"
            >
              <Italic className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              title="Gạch chân (Ctrl+U)"
              className="p-1 hover:bg-neutral-200/60 dark:hover:bg-neutral-700 rounded underline"
            >
              <Underline className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              title="Màu văn bản"
              className="flex items-center gap-0.5 p-1 hover:bg-neutral-200/60 dark:hover:bg-neutral-700 rounded"
            >
              <span className="text-[11px] font-bold underline decoration-blue-600 decoration-2">
                A
              </span>
              <ChevronDown className="w-2.5 h-2.5" />
            </button>

            <span className="h-3.5 w-px bg-neutral-300 dark:bg-neutral-700 mx-0.5" />

            <button
              type="button"
              title="Căn chỉnh"
              className="flex items-center gap-0.5 p-1 hover:bg-neutral-200/60 dark:hover:bg-neutral-700 rounded"
            >
              <AlignLeft className="w-3.5 h-3.5" />
              <ChevronDown className="w-2.5 h-2.5" />
            </button>

            <button
              type="button"
              title="Danh sách đánh số"
              className="p-1 hover:bg-neutral-200/60 dark:hover:bg-neutral-700 rounded"
            >
              <ListOrdered className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              title="Danh sách có dấu đầu dòng"
              className="p-1 hover:bg-neutral-200/60 dark:hover:bg-neutral-700 rounded"
            >
              <List className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              title="Trích dẫn"
              className="p-1 hover:bg-neutral-200/60 dark:hover:bg-neutral-700 rounded"
            >
              <Quote className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              title="Gạch ngang chữ"
              className="p-1 hover:bg-neutral-200/60 dark:hover:bg-neutral-700 rounded"
            >
              <Strikethrough className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              title="Xóa định dạng"
              className="p-1 hover:bg-neutral-200/60 dark:hover:bg-neutral-700 rounded"
            >
              <RemoveFormatting className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* THANH TÁC VỤ DƯỚI CÙNG (SEND & ACTIONS BAR) */}
        <div className="flex items-center justify-between px-4 py-2.5 border-t border-neutral-100 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-900/50">
          {/* Nhóm nút Gửi & icons */}
          <div className="flex flex-wrap items-center gap-1.5">
            {/* Nút Gửi kiểu Gmail (Split Button: Gửi | Mũi tên) */}
            <div className="inline-flex rounded-full bg-[#0b57d0] text-white shadow-xs hover:bg-[#0842a0] transition">
              <button
                type="button"
                onClick={handleSendClick}
                disabled={isSubmitting || !content.trim()}
                className="px-4 py-1.5 text-xs font-medium flex items-center gap-1.5 disabled:opacity-50"
              >
                {isSubmitting ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : null}
                <span>Gửi</span>
              </button>
              <span className="w-px bg-blue-400/40 my-1" />
              <button
                type="button"
                title="Tùy chọn gửi khác"
                className="px-2 py-1.5 hover:bg-blue-800/40 rounded-r-full transition"
              >
                <ChevronDown className="w-3 h-3" />
              </button>
            </div>

            {/* Toggle thanh định dạng chữ (Aa) */}
            <button
              type="button"
              onClick={() => setShowFormatting(!showFormatting)}
              title="Tùy chọn định dạng"
              className={`p-1.5 rounded-full hover:bg-neutral-200/70 dark:hover:bg-neutral-800 transition ${
                showFormatting ? "bg-neutral-200/70 dark:bg-neutral-800" : ""
              }`}
            >
              <span className="font-serif font-bold text-xs text-neutral-700 dark:text-neutral-300">
                Aa
              </span>
            </button>

            {/* Các icon đính kèm chuẩn Gmail */}
            <button
              type="button"
              title="Đính kèm tệp"
              className="p-1.5 text-neutral-600 dark:text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-200 hover:bg-neutral-200/60 dark:hover:bg-neutral-800 rounded-full transition"
            >
              <Paperclip className="w-4 h-4" />
            </button>

            <button
              type="button"
              title="Chèn liên kết"
              className="p-1.5 text-neutral-600 dark:text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-200 hover:bg-neutral-200/60 dark:hover:bg-neutral-800 rounded-full transition"
            >
              <Link2 className="w-4 h-4" />
            </button>

            <button
              type="button"
              title="Chèn biểu tượng cảm xúc"
              className="p-1.5 text-neutral-600 dark:text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-200 hover:bg-neutral-200/60 dark:hover:bg-neutral-800 rounded-full transition"
            >
              <Smile className="w-4 h-4" />
            </button>

            <button
              type="button"
              title="Chèn tệp từ Drive"
              className="p-1.5 text-neutral-600 dark:text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-200 hover:bg-neutral-200/60 dark:hover:bg-neutral-800 rounded-full transition"
            >
              <Folder className="w-4 h-4" />
            </button>

            <button
              type="button"
              title="Chèn ảnh"
              className="p-1.5 text-neutral-600 dark:text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-200 hover:bg-neutral-200/60 dark:hover:bg-neutral-800 rounded-full transition"
            >
              <ImageIcon className="w-4 h-4" />
            </button>

            <button
              type="button"
              title="Bật/tắt chế độ bảo mật"
              className="p-1.5 text-neutral-600 dark:text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-200 hover:bg-neutral-200/60 dark:hover:bg-neutral-800 rounded-full transition"
            >
              <Lock className="w-4 h-4" />
            </button>

            <button
              type="button"
              title="Chèn chữ ký"
              className="p-1.5 text-neutral-600 dark:text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-200 hover:bg-neutral-200/60 dark:hover:bg-neutral-800 rounded-full transition"
            >
              <PenTool className="w-4 h-4" />
            </button>

            <button
              type="button"
              title="Gửi theo lịch biểu"
              className="p-1.5 text-neutral-600 dark:text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-200 hover:bg-neutral-200/60 dark:hover:bg-neutral-800 rounded-full transition"
            >
              <Clock className="w-4 h-4" />
            </button>

            <button
              type="button"
              title="Tùy chọn khác"
              className="p-1.5 text-neutral-600 dark:text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-200 hover:bg-neutral-200/60 dark:hover:bg-neutral-800 rounded-full transition"
            >
              <MoreVertical className="w-4 h-4" />
            </button>
          </div>

          {/* Nút Thùng rác (Hủy thư nháp) bên phải */}
          <button
            type="button"
            onClick={onDiscard}
            title="Hủy thư nháp"
            className="p-2 text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200 hover:bg-neutral-200/60 dark:hover:bg-neutral-800 rounded-full transition"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
