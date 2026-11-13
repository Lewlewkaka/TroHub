import React from "react";

export default function Tabs({ tabs = [], activeTab, onChange, className = "" }) {
  return (
    <div
      className={`flex items-center gap-1.5 p-1.5 bg-gray-100/80 dark:bg-neutral-900 rounded-md border border-neutral-200/60 dark:border-neutral-800/60 overflow-x-auto ${className}`}
    >
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        const IconComponent = tab.icon;

        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            className={`flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-md transition-all duration-200 whitespace-nowrap cursor-pointer ${
              isActive
                ? "bg-white dark:bg-neutral-800 text-neutral-600 dark:text-neutral-200 shadow-sm shadow-gray-200/50 dark:shadow-neutral-950/50"
                : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 hover:bg-white/50 dark:hover:bg-neutral-800/50"
            }`}
          >
            {IconComponent && <IconComponent className="w-4 h-4" />}
            <span>{tab.label}</span>
            {tab.count !== undefined && (
              <span
                className={`ml-1 px-1.5 py-0.5 text-[11px] font-bold rounded-full ${
                  isActive
                    ? "bg-blue-50 text-blue-600 dark:bg-[#61afef]/10 dark:text-[#61afef]"
                    : "bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300"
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
