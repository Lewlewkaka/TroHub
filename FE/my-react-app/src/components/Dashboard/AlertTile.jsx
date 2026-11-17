import React from "react";
import { ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";

const TONES = {
  amber: {
    icon: "text-[#9a6700] dark:text-[#e5c07b]",
    edge: "border-l-[#e5c07b]/40 dark:border-l-[#e5c07b]/70",
  },
  rose: {
    icon: "text-[#c0392b] dark:text-[#e06c75]",
    edge: "border-l-[#e06c75]/40 dark:border-l-[#e06c75]/70",
  },
  blue: {
    icon: "text-[#2b6cb0] dark:text-[#61afef]",
    edge: "border-l-[#61afef]/40 dark:border-l-[#61afef]/70",
  },
  emerald: {
    icon: "text-[#2f7d32] dark:text-[#98c379]",
    edge: "border-l-[#98c379]/40 dark:border-l-[#98c379]/70",
  },
};

export default function AlertTile({ to, icon: Icon, title, desc, tone }) {
  const styles = TONES[tone] || TONES.blue;

  const className = `flex items-center gap-2.5 rounded-md border border-l-2 border-gray-200 bg-white p-3.5 transition-colors hover:bg-gray-50 dark:border-neutral-800 dark:bg-neutral-900 dark:hover:bg-neutral-800/60 ${styles.edge}`;

  const content = (
    <>
      <Icon
        className={`h-5 w-5 shrink-0 ${styles.icon}`}
        strokeWidth={1.8}
      />
      <div className="min-w-0 flex-1">
        <h4 className="truncate text-sm font-bold text-gray-900 dark:text-neutral-100">
          {title}
        </h4>
        <p className="mt-0.5 truncate text-xs font-medium text-gray-600 dark:text-neutral-400">
          {desc}
        </p>
      </div>
      <ChevronRight className="h-4 w-4 shrink-0 text-gray-600 dark:text-neutral-500" />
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
