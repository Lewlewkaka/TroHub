import React from "react";
import Badge from "../Badge";

export default function IdentityCardHeader({
  title,
  subtitle,
  badgeText,
  wrapperClassName = "flex items-center justify-between pb-4 mb-6 border-b border-neutral-100 dark:border-neutral-800",
  headingClassName = "text-base sm:text-lg font-bold text-neutral-950 dark:text-white",
  subtitleClassName = "text-xs sm:text-sm text-neutral-500 dark:text-neutral-400",
}) {
  return (
    <div className={wrapperClassName}>
      <div>
        <h3 className={headingClassName}>{title}</h3>
        <p className={subtitleClassName}>{subtitle}</p>
      </div>
      {badgeText && (
        <Badge variant="neutral" size="sm">
          {badgeText}
        </Badge>
      )}
    </div>
  );
}
