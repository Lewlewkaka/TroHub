import React, { useEffect, useState } from "react";

// Chỉ gộp các request đang bay cùng lúc (4 thẻ gọi chung 1 endpoint),
// KHÔNG cache lâu -> sau khi duyệt landlord, quay lại dashboard là số mới ngay.
const inflight = new Map();

function fetchWithCache(endpoint, token) {
  if (inflight.has(endpoint)) return inflight.get(endpoint);

  const promise = fetch(`http://localhost:8000${endpoint}`, {
    headers: { Authorization: `Bearer ${token}` },
  })
    .then((r) => {
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return r.json();
    })
    .finally(() => inflight.delete(endpoint));

  inflight.set(endpoint, promise);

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
  iconColor = "text-neutral-600 dark:text-neutral-300",
  lineColor = "bg-neutral-500",
  formatter,
}) {
  const [value, setValue] = useState(initialValue ?? 0);
  const Icon = typeof icon === "string" ? null : icon;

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
    <div className="relative overflow-hidden rounded-md bg-white dark:bg-neutral-900 p-6 shadow-sm border border-gray-200 dark:border-neutral-800 flex flex-col justify-between cursor-pointer">
      <div className="flex items-start justify-between gap-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-500">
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
                  ? "text-[#98c379]"
                  : "text-[#e06c75]"
              }
            >
              {isIncrease ? "↗" : "↘"} {change}
            </span>
            <span className="ml-1.5 font-normal text-gray-600 dark:text-gray-500">
              so với tháng trước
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
