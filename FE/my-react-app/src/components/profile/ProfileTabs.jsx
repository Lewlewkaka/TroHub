import React from "react";

export default function ProfileTabs({
  tabs,
  activeTab,
  onChange,
  embedded = false,
}) {
  if (embedded) {
    return (
      <div
        role="tablist"
        aria-label="Các mục trong hồ sơ"
        className="scrollbar-hide flex items-center gap-1 overflow-x-auto"
      >
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onChange(tab.id)}
              className={`relative flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap px-3 py-3 text-xs font-semibold transition-colors sm:px-4 sm:text-sm ${
                isActive
                  ? "text-neutral-950 dark:text-white"
                  : "text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-200"
              }`}
            >
              <Icon aria-hidden="true" className="h-4 w-4" />
              <span>{tab.label}</span>
              {tab.count !== undefined && (
                <span
                  className={`ml-0.5 rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                    isActive
                      ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900"
                      : "bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300"
                  }`}
                >
                  {tab.count}
                </span>
              )}
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-neutral-950 dark:bg-white"
                />
              )}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div className="scrollbar-hide flex items-center gap-2 overflow-x-auto rounded-md border border-neutral-200/80 bg-neutral-100/90 p-2 dark:border-neutral-800 dark:bg-neutral-900">
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        const Icon = tab.icon;
        return (
          <button
            key={tab.id}
            onClick={() => onChange(tab.id)}
            className={`flex cursor-pointer items-center gap-2 whitespace-nowrap rounded px-4 py-2.5 text-xs font-semibold transition-all sm:px-5 sm:text-sm ${
              isActive
                ? "bg-white text-neutral-950 shadow-xs dark:bg-neutral-800 dark:text-white"
                : "text-neutral-600 hover:bg-white/60 dark:text-neutral-400"
            }`}
          >
            <Icon className="h-4 w-4" />
            <span>{tab.label}</span>
            {tab.count !== undefined && (
              <span
                className={`ml-1 rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                  isActive
                    ? "bg-neutral-200 text-neutral-900"
                    : "bg-neutral-200/80 text-neutral-600"
                }`}
              >
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
