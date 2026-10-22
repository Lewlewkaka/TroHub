import React from "react";

export default function AnnouncementCard({ item }) {
  if (!item) return null;
  const { header, content, footer } = item;
  return (
    <div className="flex flex-col justify-between rounded-2xl border border-neutral-100 bg-white p-5 shadow-sm dark:border-neutral-800 dark:bg-neutral-900 transition-transform duration-200 hover:scale-105">
      {/* 1. HEADER */}
      <div>
        {header && (
          <div className="mb-2 text-xs font-semibold text-neutral-800 dark:text-neutral-50">
            {header.scope}
          </div>
        )}
        <h3 className="text-base font-bold text-neutral-900 dark:text-neutral-50">
          {header?.title}
        </h3>
        {/* 2. CONTENT */}
        <p className="mt-2 text-xs text-neutral-600 dark:text-neutral-200">
          {content}
        </p>
      </div>
      {/* 3. FOOTER */}
      {footer && (
        <div className="mt-4 flex justify-between border-t border-neutral-100 pt-3 text-xs text-neutral-300 dark:border-neutral-800 dark:text-neutral-300">
          <span>{footer.senderName || "Hệ thống"}</span>
          <span>{footer.createdAt}</span>
        </div>
      )}
    </div>
  );
}