import React, { useState, useMemo, useEffect } from "react";
import { PieChart as PieIcon } from "lucide-react";

const DEFAULT_ROOM_STATS = [
  { label: "Gói Cơ Bản",     count: 0, percent: 0, color: "#6366f1", bgClass: "bg-indigo-500" },
  { label: "Gói Pro",        count: 0, percent: 0, color: "#10b981", bgClass: "bg-emerald-500" },
  { label: "Gói Enterprise", count: 0, percent: 0, color: "#f59e0b", bgClass: "bg-amber-500" },
];

let chartCache = null;
let chartPromise = null;

function fetchCategoryChart(token) {
  if (chartCache) return Promise.resolve(chartCache);
  if (chartPromise) return chartPromise;

  chartPromise = fetch("http://localhost:8000/admin/dashboard/categorychart", {
    headers: { Authorization: `Bearer ${token}` },
  })
    .then((r) => {
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return r.json();
    })
    .then((data) => {
      chartCache = data;
      setTimeout(() => { chartCache = null; chartPromise = null; }, 30000);
      return data;
    });

  return chartPromise;
}

function calculateSegments(data, circumference) {
  let accumulated = 0;
  return data.map((item) => {
    const strokeDasharray = `${(item.percent / 100) * circumference} ${circumference}`;
    const strokeDashoffset = -((accumulated / 100) * circumference);
    accumulated += item.percent;
    return { ...item, strokeDasharray, strokeDashoffset };
  });
}

export default function CategoryChart({ data: propData, totalRooms: propTotal }) {
  const [data, setData] = useState(propData || DEFAULT_ROOM_STATS);
  const [totalRooms, setTotalRooms] = useState(propTotal || 0);
  const [activeItem, setActiveItem] = useState(null);

  useEffect(() => {
    if (propData && propData.length > 0) {
      setData(propData);
      setTotalRooms(propTotal || propData.reduce((s, i) => s + (i.count || 0), 0));
      return;
    }

    const userStr = localStorage.getItem("trohub_user");
    const token = userStr ? JSON.parse(userStr)?.access_token : null;
    if (!token) return;

    let mounted = true;
    fetchCategoryChart(token)
      .then((d) => {
        if (!mounted) return;
        const list = Array.isArray(d) ? d : (d?.packageDistribution || []);
        if (list.length > 0) {
          setData(list);
          setTotalRooms(list.reduce((s, i) => s + (i.count || 0), 0));
        }
      })
      .catch((err) => console.error("Lỗi load category chart:", err));

    return () => { mounted = false; };
  }, [propData, propTotal]);

  const radius = 60;
  const circumference = 2 * Math.PI * radius;
  const segments = useMemo(() => calculateSegments(data, circumference), [data, circumference]);

  if (totalRooms === 0) {
    return (
      <div className="rounded-md bg-white dark:bg-neutral-900 p-6 shadow-sm border border-gray-100 dark:border-neutral-800">
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Phân bố gói</h2>
        <p className="text-center py-10 text-gray-400 text-sm">Chưa có dữ liệu</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col justify-between rounded-md bg-white dark:bg-neutral-900 p-6 shadow-sm border border-gray-100 dark:border-neutral-800 dark:shadow-[0_0_22px_-16px_rgba(255,255,255,0.12)] hover:shadow-xl hover:shadow-gray-200/80 dark:hover:shadow-[0_0_28px_-14px_rgba(255,255,255,0.16)] hover:scale-[1.02] transition-all duration-300 ease-out h-full">
      <div className="flex items-center justify-between mb-2">
        <div>
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">Phân bố gói dịch vụ</h2>
          <p className="text-xs text-gray-400 dark:text-gray-500">Tổng {totalRooms} landlord đang dùng</p>
        </div>
        <PieIcon className="h-6 w-6 shrink-0 text-neutral-400 dark:text-neutral-300" strokeWidth={1.6} />
      </div>

      <div className="relative flex items-center justify-center my-3">
        <svg className="w-40 h-40 -rotate-90 transform" viewBox="0 0 160 160">
          <circle cx="80" cy="80" r={radius} className="stroke-neutral-100 dark:stroke-neutral-800" strokeWidth="16" fill="transparent" />
          {segments.map((item, index) => {
            const isHovered = activeItem === index;
            return (
              <circle
                key={item.label}
                cx="80" cy="80" r={radius}
                stroke={item.color}
                strokeWidth={isHovered ? "20" : "14"}
                strokeDasharray={item.strokeDasharray}
                strokeDashoffset={item.strokeDashoffset}
                strokeLinecap="round"
                fill="transparent"
                className="transition-all duration-300 cursor-pointer dark:[filter:drop-shadow(0_0_4px_rgba(255,255,255,0.18))]"
                onMouseEnter={() => setActiveItem(index)}
                onMouseLeave={() => setActiveItem(null)}
              />
            );
          })}
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-2xl font-extrabold text-gray-900 dark:text-white">
            {activeItem !== null ? `${data[activeItem]?.percent ?? 0}%` : `${data[0]?.percent ?? 0}%`}
          </span>
          <span className="text-[11px] font-medium text-gray-400 dark:text-gray-500">
            {activeItem !== null ? data[activeItem]?.label : data[0]?.label ?? "Chưa có"}
          </span>
        </div>
      </div>

      <div className="mt-2 space-y-2 pt-3 border-t border-gray-50 dark:border-neutral-800">
        {data.map((item, idx) => (
          <div
            key={item.label}
            className={`flex items-center justify-between p-2 rounded text-xs transition cursor-pointer ${
              activeItem === idx ? "bg-gray-50 dark:bg-gray-800 font-semibold" : "hover:bg-gray-50/60 dark:hover:bg-gray-800/50"
            }`}
            onMouseEnter={() => setActiveItem(idx)}
            onMouseLeave={() => setActiveItem(null)}
          >
            <div className="flex items-center gap-2">
              <span className={`h-2.5 w-2.5 rounded-full dark:shadow-[0_0_5px_rgba(255,255,255,0.35)] ${item.bgClass}`} />
              <span className="text-gray-700 dark:text-gray-300">{item.label}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-gray-900 dark:text-white">{item.count}</span>
              <span className="text-gray-400 dark:text-gray-500">({item.percent}%)</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}