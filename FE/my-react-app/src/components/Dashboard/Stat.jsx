import React, { useEffect, useState } from "react";

const GLOW_BY_ACCENT = {
  "bg-blue-500":
    "dark:shadow-[0_0_20px_-10px_rgba(59,130,246,0.5)] dark:hover:shadow-[0_0_28px_-8px_rgba(59,130,246,0.65)]",
  "bg-emerald-500":
    "dark:shadow-[0_0_20px_-10px_rgba(16,185,129,0.5)] dark:hover:shadow-[0_0_28px_-8px_rgba(16,185,129,0.65)]",
  "bg-purple-500":
    "dark:shadow-[0_0_20px_-10px_rgba(168,85,247,0.5)] dark:hover:shadow-[0_0_28px_-8px_rgba(168,85,247,0.65)]",
  "bg-amber-500":
    "dark:shadow-[0_0_20px_-10px_rgba(245,158,11,0.5)] dark:hover:shadow-[0_0_28px_-8px_rgba(245,158,11,0.65)]",
};

const cache = new Map();

function fetchWithCache(endpoint, token) {
  if (cache.has(endpoint)) return cache.get(endpoint);

  const promise = fetch(`http://localhost:8000${endpoint}`, {
    headers: { Authorization: `Bearer ${token}` },
  }).then((r) => r.json());

  cache.set(endpoint, promise);

  setTimeout(() => cache.delete(endpoint), 30000);

  return promise;
}

export default function StatCard({
  title,
  value: initialValue,
  endpoint,
  field,
  change = "",
  isIncrease = true,
  icon,
  iconColor = "text-neutral-400 dark:text-neutral-300",
  lineColor = "bg-neutral-500",
  formatter,
}) {
  const [value, setValue] = useState(initialValue ?? 0);
  const Icon = typeof icon === "string" ? null : icon;
  const glowClass = GLOW_BY_ACCENT[lineColor] || "";

  useEffect(() => {
    if (initialValue !== undefined || !endpoint || !field) return;

    const userStr = localStorage.getItem("trohub_user");
    const token = userStr ? JSON.parse(userStr)?.access_token : null;
    if (!token) return;

    let mounted = true;

    fetchWithCache(endpoint, token)
      .then((data) => {
        if (!mounted) return;
        const raw = data[field] ?? 0;
        setValue(formatter ? formatter(raw) : String(raw));
      })
      .catch(console.error);

    return () => {
      mounted = false;
    };
  }, [initialValue, endpoint, field]);

  return (
    <div className={`relative overflow-hidden rounded-md bg-white dark:bg-neutral-900 p-6 shadow-sm border border-gray-200 dark:border-neutral-800 flex flex-col justify-between cursor-pointer hover:shadow-xl hover:shadow-gray-200/80 dark:hover:shadow-neutral-800/60 hover:scale-[1.02] transition-all duration-300 ease-out ${glowClass}`}>
      <div className="flex items-start justify-between gap-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500">
          {title}
        </span>
        {icon &&
          (typeof icon === "string" ? (
            <span className={`shrink-0 text-lg leading-none ${iconColor}`}>
              {icon}
            </span>
          ) : (
            <Icon
              className={`h-6 w-6 shrink-0 ${iconColor}`}
              strokeWidth={1.6}
            />
          ))}
      </div>

      <div className="mt-4">
        <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
          {value}
        </h3>

        {change && (
          <div className="mt-2 flex items-center text-xs font-semibold">
            <span
              className={
                isIncrease
                  ? "text-emerald-500 dark:text-emerald-400"
                  : "text-red-500 dark:text-red-400"
              }
            >
              {isIncrease ? "↗" : "↘"} {change}
            </span>
            <span className="ml-1.5 font-normal text-gray-400 dark:text-gray-500">
              vs last month
            </span>
          </div>
        )}
      </div>

      <div
        className={`absolute bottom-0 left-0 right-0 h-1 rounded-b-md ${lineColor}`}
      />
    </div>
  );
}
