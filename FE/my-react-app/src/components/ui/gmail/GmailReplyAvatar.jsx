import React from "react";

export default function GmailReplyAvatar({
  senderName,
  senderAvatar,
  avatarBg,
}) {
  const initial = (senderName || "L").trim().charAt(0).toUpperCase();

  if (senderAvatar) {
    return (
      <img
        src={senderAvatar}
        alt={senderName}
        className="h-10 w-10 shrink-0 rounded-full object-cover shadow-xs bg-neutral-100 dark:bg-neutral-800"
      />
    );
  }

  return (
    <div
      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-base font-semibold text-white shadow-xs ${avatarBg}`}
    >
      {initial}
    </div>
  );
}
