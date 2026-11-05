import React from "react";

/**
 * Thanh điều hướng tab của trang hồ sơ.
 */
export default function ProfileTabs({ tabs, activeTab, onChange }) {
  return (
    <div className="scrollbar-hide flex items-center gap-2 overflow-x-auto rounded-2xl border border-neutral-200/80 bg-neutral-100/90 p-2 dark:border-neutral-800 dark:bg-neutral-900">
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        const Icon = tab.icon;
        return (
          <button
            key={tab.id}
            onClick={() => onChange(tab.id)}
            className={`flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl px-4 py-2.5 text-xs font-semibold transition-all sm:px-5 sm:text-sm ${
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
