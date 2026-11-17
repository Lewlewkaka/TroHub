import React from "react";
import { CornerUpLeft, ChevronDown, ExternalLink } from "lucide-react";

export default function GmailReplyRecipientBar({ recipientEmail }) {
  return (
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
        className="p-1 text-neutral-600 dark:text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 rounded hover:bg-neutral-100 dark:hover:bg-neutral-800 transition"
      >
        <ExternalLink className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
