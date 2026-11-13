import React from "react";
import { ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";

const TONES = {
  amber: {
    chip: "bg-amber-500/10 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400",
    edge: "border-l-amber-400 dark:border-l-amber-500/70",
  },
  rose: {
    chip: "bg-rose-500/10 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400",
    edge: "border-l-rose-400 dark:border-l-rose-500/70",
  },
  blue: {
    chip: "bg-blue-500/10 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400",
    edge: "border-l-blue-400 dark:border-l-blue-500/70",
  },
  emerald: {
    chip: "bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400",
    edge: "border-l-emerald-400 dark:border-l-emerald-500/70",
  },
};

export default function AlertTile({ to, icon: Icon, title, desc, tone }) {
  const styles = TONES[tone] || TONES.blue;

  const className = `flex items-center gap-3 rounded-md border border-l-2 border-gray-200 bg-white p-4 transition-colors hover:bg-gray-50 dark:border-neutral-800 dark:bg-neutral-900 dark:hover:bg-neutral-800/60 ${styles.edge}`;

  const content = (
    <>
      <span
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded ${styles.chip}`}
      >
        <Icon className="h-5 w-5" strokeWidth={1.8} />
      </span>
      <div className="min-w-0 flex-1">
        <h4 className="truncate text-sm font-bold text-gray-900 dark:text-neutral-100">
          {title}
        </h4>
        <p className="mt-0.5 truncate text-xs font-medium text-gray-500 dark:text-neutral-400">
          {desc}
        </p>
      </div>
      <ChevronRight className="h-4 w-4 shrink-0 text-gray-400 dark:text-neutral-500" />
    </>
  );

  if (!to) {
    return <div className={className}>{content}</div>;
  }

  return (
    <Link to={to} className={className}>
      {content}
    </Link>
  );
}
