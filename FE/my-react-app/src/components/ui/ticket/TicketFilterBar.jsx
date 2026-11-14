import TicketSourceTabs from "./TicketSourceTabs";

export default function TicketFilterBar({
  searchTerm,
  onSearchChange,
  sourceTabs,
  sourceFilter,
  onSourceChange,
  sourceCounts,
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="relative w-full sm:w-80">
        <input
          type="text"
          placeholder="Tìm theo tiêu đề, nội dung, người gửi..."
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full h-9 px-3 text-xs rounded-md border border-slate-200 bg-white dark:border-neutral-800 dark:bg-neutral-900 focus:outline-none focus:ring-2 focus:ring-[#61afef]/20"
        />
      </div>

      <TicketSourceTabs
        tabs={sourceTabs}
        sourceFilter={sourceFilter}
        onSourceChange={onSourceChange}
        sourceCounts={sourceCounts}
      />
    </div>
  );
}
