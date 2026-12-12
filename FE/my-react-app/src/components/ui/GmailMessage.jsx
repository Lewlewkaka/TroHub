import React, { useState } from "react";
import {
  Star,
  Smile,
  CornerUpLeft,
  MoreVertical,
  ChevronDown,
} from "lucide-react";

export default function GmailMessage({
  senderName = "Người gửi",
  senderEmail = "user@example.com",
  recipientName = "Ban Quản Trị",
  recipientEmail = "support@system.com",
  createdAt,
  content,
  images = [],
  onReply,
  avatarUrl,
  avatarBg = "bg-[#c0392b]",
}) {
  const [isStarred, setIsStarred] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  const initial = (senderName || "U").trim().charAt(0).toUpperCase();

  const formatGmailTime = (isoString) => {
    if (!isoString) return "";
    try {
      const date = new Date(isoString);
      const days = [
        "Chủ Nhật",
        "Thứ 2",
        "Thứ 3",
        "Thứ 4",
        "Thứ 5",
        "Thứ 6",
        "Thứ 7",
      ];
      const hours = String(date.getHours()).padStart(2, "0");
      const minutes = String(date.getMinutes()).padStart(2, "0");
      const dayName = days[date.getDay()];
      const day = date.getDate();
      const month = date.getMonth() + 1;

      const diffDays = Math.floor(
        (new Date().getTime() - date.getTime()) / (1000 * 3600 * 24)
      );
      const relative =
        diffDays <= 0
          ? "hôm nay"
          : diffDays === 1
          ? "hôm qua"
          : `${diffDays} ngày trước`;

      return `${hours}:${minutes} ${dayName}, ${day} thg ${month} (${relative})`;
    } catch {
      return isoString;
    }
  };

  return (
    <div className="py-2">
      
      <div className="flex items-start justify-between gap-4">
        
        <div className="flex min-w-0 flex-1 items-start gap-3">
          {avatarUrl ? (
            <img
              src={avatarUrl}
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

          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline gap-1.5 leading-snug">
              <span className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                {senderName}
              </span>
              <span className="break-all text-xs font-normal text-neutral-600 dark:text-neutral-400">
                &lt;{senderEmail}&gt;
              </span>
            </div>

            
            <div className="relative mt-0.5">
              <button
                type="button"
                onClick={() => setShowDetails(!showDetails)}
                className="inline-flex items-center gap-1 text-xs text-neutral-600 dark:text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-200 transition"
              >
                <span>đến {recipientEmail ? recipientEmail.split("@")[0] : recipientName}</span>
                <ChevronDown className="w-3 h-3" />
              </button>

              
              {showDetails && (
                <div className="absolute left-0 top-full mt-1 z-20 w-72 rounded-md border border-neutral-200 bg-white p-3 shadow-lg dark:border-neutral-700 dark:bg-neutral-800 text-xs space-y-1">
                  <div className="flex justify-between">
                    <span className="text-neutral-600 dark:text-neutral-400">Từ:</span>
                    <span className="font-medium text-neutral-800 dark:text-neutral-200">
                      {senderName} &lt;{senderEmail}&gt;
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-600 dark:text-neutral-400">Đến:</span>
                    <span className="font-medium text-neutral-800 dark:text-neutral-200">
                      {recipientName} &lt;{recipientEmail}&gt;
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-600 dark:text-neutral-400">Thời gian:</span>
                    <span className="text-neutral-700 dark:text-neutral-300">
                      {formatGmailTime(createdAt)}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        
        <div className="flex items-center gap-1.5 shrink-0">
          <span className="hidden sm:inline text-xs text-neutral-600 dark:text-neutral-400 mr-1">
            {formatGmailTime(createdAt)}
          </span>

          <button
            type="button"
            onClick={() => setIsStarred(!isStarred)}
            title="Gắn dấu sao"
            className={`hidden rounded-full p-1.5 transition hover:bg-neutral-100 sm:inline-flex dark:hover:bg-neutral-800 ${
              isStarred
                ? "text-[#e5c07b] fill-[#e5c07b]"
                : "text-neutral-600 dark:text-neutral-400 hover:text-neutral-700"
            }`}
          >
            <Star className={`w-4 h-4 ${isStarred ? "fill-[#e5c07b]" : ""}`} />
          </button>

          <button
            type="button"
            title="Thêm phản ứng biểu tượng cảm xúc"
            className="hidden rounded-full p-1.5 text-neutral-600 transition hover:bg-neutral-100 hover:text-neutral-800 sm:inline-flex dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-200"
          >
            <Smile className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onReply}
            title="Trả lời"
            className="p-1.5 text-neutral-600 hover:text-neutral-800 dark:text-neutral-400 dark:hover:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-full transition"
          >
            <CornerUpLeft className="w-4 h-4" />
          </button>

          <button
            type="button"
            title="Khác"
            className="hidden rounded-full p-1.5 text-neutral-600 transition hover:bg-neutral-100 hover:text-neutral-800 sm:inline-flex dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-200"
          >
            <MoreVertical className="w-4 h-4" />
          </button>
        </div>
      </div>

      
      <div className="mt-5 pl-13 text-sm leading-relaxed text-neutral-800 dark:text-neutral-200 whitespace-pre-wrap font-sans">
        {content}
      </div>

      {images.length > 0 && (
        <div className="mt-3 pl-13 flex flex-wrap gap-2">
          {images.map((url) => (
            <a
              key={url}
              href={url}
              target="_blank"
              rel="noreferrer"
              className="group/image block overflow-hidden rounded-md border border-neutral-200 dark:border-neutral-700"
            >
              <img
                src={url}
                alt=""
                loading="lazy"
                className="h-24 w-24 object-cover transition group-hover/image:scale-105"
              />
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
