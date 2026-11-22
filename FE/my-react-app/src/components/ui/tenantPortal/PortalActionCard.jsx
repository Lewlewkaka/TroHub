import { ArrowUpRight } from "lucide-react";

export default function PortalActionCard({
  icon: Icon,
  title,
  description,
  cta,
  onClick,
  disabled = false,
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="group flex w-full cursor-pointer flex-col items-start rounded-md border border-neutral-200 bg-white p-5 text-left shadow-sm transition hover:border-neutral-300 hover:bg-neutral-50/60 disabled:cursor-not-allowed disabled:opacity-50 dark:border-neutral-800 dark:bg-neutral-900 dark:hover:border-neutral-700 dark:hover:bg-neutral-800/40"
    >
      <span className="flex h-10 w-10 items-center justify-center rounded-md border border-neutral-200 bg-neutral-50 text-neutral-700 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200">
        {Icon && <Icon className="h-5 w-5" />}
      </span>

      <span className="mt-4 text-sm font-semibold text-neutral-950 dark:text-white">
        {title}
      </span>
      <span className="mt-1 text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
        {description}
      </span>

      <span className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-neutral-900 dark:text-neutral-100">
        {cta}
        <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </span>
    </button>
  );
}
