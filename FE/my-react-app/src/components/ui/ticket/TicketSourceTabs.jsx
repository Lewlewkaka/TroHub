export default function TicketSourceTabs({
  tabs,
  sourceFilter,
  onSourceChange,
  sourceCounts,
}) {
  return (
    <div className="flex items-center gap-1 rounded-md bg-slate-100 p-1 dark:bg-neutral-800/60 border border-slate-200/60 dark:border-neutral-800">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = sourceFilter === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onSourceChange(tab.id)}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer ${
              isActive
                ? "bg-white text-slate-900 shadow-sm dark:bg-neutral-900 dark:text-white"
                : "text-slate-600 hover:text-slate-800 dark:text-neutral-400 dark:hover:text-neutral-200"
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            {tab.label}
            <span
              className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                isActive
                  ? "bg-[#61afef]/10 text-[#61afef]"
                  : "bg-slate-200 text-slate-600 dark:bg-neutral-700 dark:text-neutral-300"
              }`}
            >
              {sourceCounts[tab.id]}
            </span>
          </button>
        );
      })}
    </div>
  );
}
