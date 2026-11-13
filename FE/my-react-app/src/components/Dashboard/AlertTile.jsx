import React from "react";
import { ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";

const TONES = {
  amber: {
    chip: "bg-amber-500/10 text-amber-600 dark:bg-[#e5c07b]/15 dark:text-[#e5c07b]",
    edge: "border-l-amber-400 dark:border-l-[#e5c07b]/70",
  },
  rose: {
    chip: "bg-rose-500/10 text-rose-600 dark:bg-[#e06c75]/15 dark:text-[#e06c75]",
    edge: "border-l-rose-400 dark:border-l-[#e06c75]/70",
  },
  blue: {
    chip: "bg-blue-500/10 text-blue-600 dark:bg-[#61afef]/15 dark:text-[#61afef]",
    edge: "border-l-blue-400 dark:border-l-[#61afef]/70",
  },
  emerald: {
    chip: "bg-emerald-500/10 text-emerald-600 dark:bg-[#98c379]/15 dark:text-[#98c379]",
    edge: "border-l-emerald-400 dark:border-l-[#98c379]/70",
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
