import React from "react";

export default function ProgressBar({
  value = 0,
  max = 100,
  color = "bg-blue-600 dark:bg-[#61afef]",
  bgColor = "bg-gray-100",
  height = "h-2",
  showLabel = false,
  label = "",
  className = "",
}) {
  const percentage = Math.min(100, Math.max(0, Math.round((value / max) * 100)));

  return (
    <div className={`w-full ${className}`}>
      {(showLabel || label) && (
        <div className="flex justify-between items-center mb-1.5 text-xs">
          <span className="font-medium text-gray-700">{label}</span>
          <span className="font-semibold text-gray-900">{percentage}%</span>
        </div>
      )}
      <div className={`w-full overflow-hidden rounded-full ${bgColor} ${height}`}>
        <div
          className={`${height} rounded-full ${color} transition-all duration-500 ease-out`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
