export default function PortalStatCard({ icon: Icon, label, value, hint, badge }) {
  return (
    <div className="rounded-md border border-neutral-200 bg-white p-5 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
      <div className="flex items-center justify-between gap-3">
        <span className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-neutral-600 dark:text-neutral-500">
          {Icon && <Icon className="h-3.5 w-3.5" />}
          {label}
        </span>
        {badge}
      </div>
      <p className="mt-3 text-lg font-semibold tracking-tight text-neutral-950 dark:text-white">
        {value}
      </p>
      {hint && (
        <p className="mt-0.5 truncate text-xs text-neutral-600 dark:text-neutral-400">
          {hint}
        </p>
      )}
    </div>
  );
}
