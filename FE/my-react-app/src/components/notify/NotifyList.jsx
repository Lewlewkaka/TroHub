import React from "react";
import { Inbox, Search } from "lucide-react";
import { TABS, getTypeInfo } from "./notifyData";

export default function NotifyList({
  notifications,
  activeTab,
  onChangeTab,
  searchTerm,
  onChangeSearch,
  onSelect,
  currentUserId,
}) {
  const total = notifications.length;
  const unread = notifications.filter((item) => !item.isRead).length;
  const read = total - unread;
  const currentId = currentUserId ? String(currentUserId) : "";
  const sent = notifications.filter(
    (item) => item.senderId && String(item.senderId) === currentId,
  ).length;

  const tabCounts = {
    ALL: total,
    UNREAD: unread,
    READ: read,
    SENT: sent,
  };

  const keyword = searchTerm.trim().toLowerCase();

  const filteredNotifications = notifications.filter((item) => {
    if (activeTab === "UNREAD" && item.isRead) return false;
    if (activeTab === "READ" && !item.isRead) return false;
    if (activeTab === "SENT" && String(item.senderId || "") !== currentId)
      return false;
    if (keyword === "") return true;

    return (
      item.title.toLowerCase().includes(keyword) ||
      item.content.toLowerCase().includes(keyword) ||
      item.senderName.toLowerCase().includes(keyword)
    );
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="inline-flex items-center gap-1 rounded-md border border-neutral-200/70 bg-neutral-100/80 p-1 dark:border-neutral-800 dark:bg-neutral-800/60">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChangeTab(tab.id)}
              className={`cursor-pointer rounded-md px-3.5 py-1.5 text-xs font-semibold transition sm:text-sm ${
                activeTab === tab.id
                  ? "bg-white text-neutral-900 shadow-sm ring-1 ring-black/5 dark:bg-neutral-900 dark:text-white dark:ring-white/10"
                  : "text-neutral-700 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-200"
              }`}
            >
              {tab.label}
              <span
                className={`ml-1.5 rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                  activeTab === tab.id
                    ? "bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300"
                    : "bg-white text-neutral-600 dark:bg-neutral-900 dark:text-neutral-500"
                }`}
              >
                {tabCounts[tab.id]}
              </span>
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500 dark:text-neutral-400" />
          <input
            type="text"
            placeholder="Tìm theo tiêu đề, người gửi..."
            value={searchTerm}
            onChange={(e) => onChangeSearch(e.target.value)}
            className="h-9 w-full rounded-md border border-neutral-200 bg-white pl-9 pr-3 text-xs text-neutral-800 outline-none transition focus:ring-2 focus:ring-[#61afef]/20 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200"
          />
        </div>
      </div>

      {filteredNotifications.length > 0 ? (
        <div className="space-y-2">
          {filteredNotifications.map((item) => {
            const info = getTypeInfo(item.type);
            const Icon = info.icon;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelect(item)}
                className={`flex w-full cursor-pointer items-start gap-3 rounded-md border p-4 text-left transition hover:border-neutral-300 hover:bg-neutral-50 dark:hover:border-neutral-700 dark:hover:bg-neutral-800/60 ${
                  item.isRead
                    ? "border-neutral-100 bg-white dark:border-neutral-800 dark:bg-neutral-900"
                    : "border-[#61afef]/30 bg-[#61afef]/5 dark:border-[#61afef]/25 dark:bg-[#61afef]/10"
                }`}
              >
                <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${info.color}`} />

                <span className="min-w-0 flex-1">
                  <span className="flex items-start justify-between gap-3">
                    <span
                      className={`truncate text-sm ${
                        item.isRead
                          ? "font-medium text-neutral-800 dark:text-neutral-200"
                          : "font-semibold text-neutral-900 dark:text-white"
                      }`}
                    >
                      {item.title}
                    </span>
                    <span className="shrink-0 text-[11px] text-neutral-600 dark:text-neutral-400">
                      {item.createdAtLabel}
                    </span>
                  </span>

                  <span className="mt-1 line-clamp-2 block text-xs leading-relaxed text-neutral-700 dark:text-neutral-400">
                    {item.content}
                  </span>

                  <span className="mt-2 flex flex-wrap items-center gap-2 text-[11px]">
                    <span
                      className={`rounded border px-1.5 py-0.5 font-medium ${info.tone}`}
                    >
                      {info.label}
                    </span>
                    <span className="text-neutral-500 dark:text-neutral-500">•</span>
                    <span className="text-neutral-700 dark:text-neutral-400">
                      {item.senderName}
                    </span>
                    {!item.isRead && (
                      <span className="ml-auto inline-flex items-center gap-1.5 font-semibold text-[#2b6cb0] dark:text-[#61afef]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#61afef]" />
                        Chưa đọc
                      </span>
                    )}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-md border border-neutral-100 bg-white p-12 text-center dark:border-neutral-800 dark:bg-neutral-900">
          <Inbox className="mb-3 h-12 w-12 text-neutral-400 dark:text-neutral-600" />
          <h3 className="text-base font-bold text-neutral-800 dark:text-neutral-200">
            Không có thông báo nào
          </h3>
          <p className="mt-1 text-xs text-neutral-600 dark:text-neutral-400">
            Thử đổi bộ lọc hoặc từ khóa tìm kiếm.
          </p>
        </div>
      )}
    </div>
  );
}
