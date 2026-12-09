import React, { useState, useRef, useEffect } from "react";
import ImageUploader from "./ticket/ImageUploader";
import GmailReplyAvatar from "./gmail/GmailReplyAvatar";
import GmailReplyRecipientBar from "./gmail/GmailReplyRecipientBar";
import GmailReplyFormattingToolbar from "./gmail/GmailReplyFormattingToolbar";
import GmailReplyActionBar from "./gmail/GmailReplyActionBar";

export default function GmailReplyComposer({
  recipientEmail = "user@student.ctu.edu.vn",
  senderName = "Tôi",
  senderAvatar,
  avatarBg = "bg-[#c0392b]",
  files = [],
  onFilesChange,
  onSend,
  onDiscard,
  isSubmitting = false,
}) {
  const [content, setContent] = useState("");
  const [showFormatting, setShowFormatting] = useState(true);
  const [showTrimmed, setShowTrimmed] = useState(false);
  const textareaRef = useRef(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  }, []);

  const handleKeyDown = (e) => {
    if (e.ctrlKey && e.key === "Enter") {
      e.preventDefault();
      if (content.trim() && !isSubmitting) {
        onSend(content.trim(), files);
      }
    }
  };

  const handleSendClick = () => {
    if (content.trim() && !isSubmitting) {
      onSend(content.trim(), files);
    }
  };

  return (
    <div className="flex items-start gap-3 pt-4">
      <GmailReplyAvatar
        senderName={senderName}
        senderAvatar={senderAvatar}
        avatarBg={avatarBg}
      />

      <div className="flex-1 rounded-md border border-neutral-300 bg-white shadow-xs dark:border-neutral-700 dark:bg-neutral-900 overflow-hidden">
        <GmailReplyRecipientBar recipientEmail={recipientEmail} />

        <div className="p-4 space-y-2">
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
              <div className="mt-2 pl-3 border-l-2 border-neutral-300 text-xs text-neutral-600 dark:text-neutral-500 italic">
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

        {showFormatting && <GmailReplyFormattingToolbar />}

        {onFilesChange && (
          <div className="px-4 pb-3">
            <ImageUploader
              files={files}
              onChange={onFilesChange}
              label=""
            />
          </div>
        )}

        <GmailReplyActionBar
          showFormatting={showFormatting}
          onToggleFormatting={() => setShowFormatting(!showFormatting)}
          onSendClick={handleSendClick}
          onDiscard={onDiscard}
          isSubmitting={isSubmitting}
          canSend={Boolean(content.trim())}
        />
      </div>
    </div>
  );
}
