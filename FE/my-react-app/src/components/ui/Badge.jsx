import React from "react";

export default function Badge({
  children,
  variant = "neutral",
  size = "sm",
  dot = false,
  className = "",
}) {
  const variantStyles = {
    success:
      "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-[#98c379]/10 dark:text-[#98c379] dark:border-[#98c379]/30",
    warning:
      "bg-amber-50 text-amber-700 border-amber-200 dark:bg-[#e5c07b]/10 dark:text-[#e5c07b] dark:border-[#e5c07b]/30",
    danger:
      "bg-red-50 text-red-700 border-red-200 dark:bg-[#e06c75]/10 dark:text-[#e06c75] dark:border-[#e06c75]/30",
    info:
      "bg-blue-50 text-blue-700 border-blue-200 dark:bg-[#61afef]/10 dark:text-[#61afef] dark:border-[#61afef]/30",
    purple:
      "bg-purple-50 text-purple-700 border-purple-200 dark:bg-[#c678dd]/10 dark:text-[#c678dd] dark:border-[#c678dd]/30",
    neutral:
      "bg-gray-50 text-gray-700 border-gray-200 dark:bg-neutral-800 dark:text-neutral-300 dark:border-neutral-700",
  };

  const dotColors = {
    success: "bg-emerald-500 dark:bg-[#98c379]",
    warning: "bg-amber-500 dark:bg-[#e5c07b]",
    danger: "bg-red-500 dark:bg-[#e06c75]",
    info: "bg-blue-500 dark:bg-[#61afef]",
    purple: "bg-purple-500 dark:bg-[#c678dd]",
    neutral: "bg-gray-400",
  };

  const sizeStyles = {
    xs: "px-2 py-0.5 text-[11px]",
    sm: "px-2.5 py-1 text-xs",
    md: "px-3 py-1.5 text-sm",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-medium rounded border ${
        variantStyles[variant] || variantStyles.neutral
      } ${sizeStyles[size] || sizeStyles.sm} ${className}`}
    >
      {dot && (
        <span
          className={`h-1.5 w-1.5 rounded-full ${
            dotColors[variant] || dotColors.neutral
          }`}
        />
      )}
      {children}
    </span>
  );
}
