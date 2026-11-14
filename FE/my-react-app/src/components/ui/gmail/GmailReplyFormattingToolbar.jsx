import React from "react";
import {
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
  ChevronDown,
} from "lucide-react";

const toolButton =
  "p-1 hover:bg-neutral-200/60 dark:hover:bg-neutral-700 rounded transition";

export default function GmailReplyFormattingToolbar() {
  return (
    <div className="mx-4 mb-2 inline-flex flex-wrap items-center gap-1 rounded-full bg-[#edf2fa] px-3 py-1 text-xs text-neutral-700 shadow-2xs dark:bg-neutral-800 dark:text-neutral-300">
      <button type="button" title="Hoàn tác" className={toolButton}>
        <Undo className="w-3.5 h-3.5" />
      </button>
      <button type="button" title="Làm lại" className={toolButton}>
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
        className={`${toolButton} font-bold`}
      >
        <Bold className="w-3.5 h-3.5" />
      </button>
      <button
        type="button"
        title="In nghiêng (Ctrl+I)"
        className={`${toolButton} italic`}
      >
        <Italic className="w-3.5 h-3.5" />
      </button>
      <button
        type="button"
        title="Gạch chân (Ctrl+U)"
        className={`${toolButton} underline`}
      >
        <Underline className="w-3.5 h-3.5" />
      </button>

      <button
        type="button"
        title="Màu văn bản"
        className="flex items-center gap-0.5 p-1 hover:bg-neutral-200/60 dark:hover:bg-neutral-700 rounded"
      >
        <span className="text-[11px] font-bold underline decoration-[#61afef] decoration-2">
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

      <button type="button" title="Danh sách đánh số" className={toolButton}>
        <ListOrdered className="w-3.5 h-3.5" />
      </button>
      <button
        type="button"
        title="Danh sách có dấu đầu dòng"
        className={toolButton}
      >
        <List className="w-3.5 h-3.5" />
      </button>

      <button type="button" title="Trích dẫn" className={toolButton}>
        <Quote className="w-3.5 h-3.5" />
      </button>
      <button type="button" title="Gạch ngang chữ" className={toolButton}>
        <Strikethrough className="w-3.5 h-3.5" />
      </button>
      <button type="button" title="Xóa định dạng" className={toolButton}>
        <RemoveFormatting className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
