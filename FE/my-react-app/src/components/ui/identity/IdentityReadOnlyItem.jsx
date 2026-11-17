import React from "react";

export default function IdentityReadOnlyItem({
  label,
  value,
  mono = false,
  children,
}) {
  return (
    <div className="p-3 rounded-md bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-100 dark:border-neutral-800 space-y-1">
      <span className="text-[11px] font-semibold text-neutral-600 dark:text-neutral-400 block uppercase tracking-wider">
        {label}
      </span>
      {children ?? (
        <b
          className={`text-neutral-900 dark:text-white text-sm ${
            mono ? "font-mono" : ""
          }`}
        >
          {value}
        </b>
      )}
    </div>
  );
}
