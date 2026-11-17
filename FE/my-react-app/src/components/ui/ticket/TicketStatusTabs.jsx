export default function TicketStatusTabs({
  tabs,
  statusFilter,
  onStatusChange,
  statusCounts,
}) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = statusFilter === tab.id;
        const count = statusCounts[tab.id] || 0;

        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onStatusChange(tab.id)}
            className={`flex items-center gap-2.5 rounded-md border p-3 text-left transition-all cursor-pointer ${
              isActive
                ? "border-neutral-300 bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-800 shadow-sm"
                : "border-neutral-200 bg-white hover:border-neutral-400 dark:border-neutral-800 dark:bg-neutral-900/80"
            }`}
          >
            <Icon
              className={`h-5 w-5 shrink-0 ${tab.iconCls}`}
              strokeWidth={1.6}
            />
            <div className="min-w-0">
              <p
                className={`text-xs font-semibold ${
                  isActive
                    ? "text-[#2b6cb0] dark:text-[#61afef]"
                    : "text-slate-600 dark:text-neutral-400"
                }`}
              >
                {tab.label}
              </p>
              <p className="text-base font-bold text-slate-900 dark:text-white">
                {count}
              </p>
            </div>
          </button>
        );
      })}
    </div>
  );
}
