import React, { useEffect, useState } from "react";

// ============================================================
// CACHE PROMISE — tránh 4 StatCard gọi 4 lần cùng 1 API
// ============================================================
const cache = new Map();

function fetchWithCache(endpoint, token) {
  if (cache.has(endpoint)) return cache.get(endpoint);

  const promise = fetch(`http://localhost:8000${endpoint}`, {
    headers: { Authorization: `Bearer ${token}` },
  }).then((r) => r.json());

  cache.set(endpoint, promise);

  // Xóa cache sau 30s để lần sau reload lại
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
  iconBg = "bg-emerald-50 text-emerald-500 dark:bg-emerald-950/50 dark:text-emerald-400",
  lineColor = "bg-emerald-500",
  formatter,
}) {
  const [value, setValue] = useState(initialValue ?? 0);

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

    return () => { mounted = false; };
  }, [initialValue, endpoint, field]);

  return (
    <div className="relative overflow-hidden rounded-2xl bg-white dark:bg-neutral-900 p-6 shadow-sm border border-gray-200 dark:border-neutral-800 flex flex-col justify-between cursor-pointer hover:shadow-xl hover:shadow-gray-200/80 dark:hover:shadow-neutral-800/60 hover:scale-[1.02] transition-all duration-300 ease-out">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500">
          {title}
        </span>
        <div className={`flex h-10 w-10 items-center justify-center rounded-xl text-lg font-bold ${iconBg}`}>
          {icon}
        </div>
      </div>

      <div className="mt-4">
        <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
          {value}
        </h3>

        {change && (
          <div className="mt-2 flex items-center text-xs font-semibold">
            <span className={isIncrease ? "text-emerald-500 dark:text-emerald-400" : "text-red-500 dark:text-red-400"}>
              {isIncrease ? "↗" : "↘"} {change}
            </span>
            <span className="ml-1.5 font-normal text-gray-400 dark:text-gray-500">vs last month</span>
          </div>
        )}
      </div>

      <div className={`absolute bottom-0 left-0 right-0 h-1 rounded-b-2xl ${lineColor}`} />
    </div>
  );
}