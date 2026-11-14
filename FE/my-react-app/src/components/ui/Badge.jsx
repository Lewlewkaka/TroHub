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
      "bg-[#98c379]/10 text-[#98c379] border-[#98c379]/30",
    warning:
      "bg-[#e5c07b]/10 text-[#e5c07b] border-[#e5c07b]/30",
    danger:
      "bg-[#e06c75]/10 text-[#e06c75] border-[#e06c75]/30",
    info:
      "bg-[#61afef]/10 text-[#61afef] border-[#61afef]/30",
    purple:
      "bg-[#c678dd]/10 text-[#c678dd] border-[#c678dd]/30",
    neutral:
      "bg-gray-50 text-gray-700 border-gray-200 dark:bg-neutral-800 dark:text-neutral-300 dark:border-neutral-700",
  };

  const dotColors = {
    success: "bg-[#98c379]",
    warning: "bg-[#e5c07b]",
    danger: "bg-[#e06c75]",
    info: "bg-[#61afef]",
    purple: "bg-[#c678dd]",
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
