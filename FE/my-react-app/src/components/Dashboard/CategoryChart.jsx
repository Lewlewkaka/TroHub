import React, { useState, useMemo, useEffect } from "react";
import { PieChart as PieIcon } from "lucide-react";

const DEFAULT_ROOM_STATS = [
  { label: "Gói Cơ Bản",     count: 0, percent: 0, color: "#61afef" },
  { label: "Gói Pro",        count: 0, percent: 0, color: "#98c379" },
  { label: "Gói Enterprise", count: 0, percent: 0, color: "#e5c07b" },
];

// Chỉ gộp request đang bay, không cache lâu để số liệu luôn mới
let chartPromise = null;

function fetchCategoryChart(token) {
  if (chartPromise) return chartPromise;

  chartPromise = fetch("http://localhost:8000/admin/dashboard/categorychart", {
    headers: { Authorization: `Bearer ${token}` },
  })
    .then((r) => {
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return r.json();
    })
    .finally(() => {
      chartPromise = null;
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
  const [loading, setLoading] = useState(!propData);

  useEffect(() => {
    if (propData && propData.length > 0) {
      setData(propData);
      setTotalRooms(propTotal || propData.reduce((s, i) => s + (i.count || 0), 0));
      setLoading(false);
      return;
    }

    const userStr = localStorage.getItem("trohub_user");
    let token = null;
    try {
      token = userStr ? JSON.parse(userStr)?.access_token : null;
    } catch {
      token = null;
    }
    if (!token) {
      setLoading(false);
      return;
    }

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
      .catch((err) => console.error("Lỗi load category chart:", err))
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => { mounted = false; };
  }, [propData, propTotal]);

  const radius = 60;
  const circumference = 2 * Math.PI * radius;
  const segments = useMemo(() => calculateSegments(data, circumference), [data, circumference]);

  if (loading) {
    return (
      <div className="rounded-md bg-white dark:bg-neutral-900 p-6 shadow-sm border border-gray-100 dark:border-neutral-800">
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Phân bố gói</h2>
        <p className="text-center py-10 text-gray-600 dark:text-gray-400 text-sm">Đang tải dữ liệu...</p>
      </div>
    );
  }

  if (totalRooms === 0) {
    return (
      <div className="rounded-md bg-white dark:bg-neutral-900 p-6 shadow-sm border border-gray-100 dark:border-neutral-800">
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Phân bố gói</h2>
        <p className="text-center py-10 text-gray-600 dark:text-gray-400 text-sm">Chưa có dữ liệu</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col justify-between rounded-md bg-white dark:bg-neutral-900 p-6 shadow-sm border border-gray-100 dark:border-neutral-800 h-full">
      <div className="flex items-center justify-between mb-2">
        <div>
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">Phân bố gói dịch vụ</h2>
          <p className="text-xs text-gray-600 dark:text-gray-500">Tổng {totalRooms} chủ trọ đang dùng</p>
        </div>
        <PieIcon className="h-6 w-6 shrink-0 text-neutral-600 dark:text-neutral-300" strokeWidth={1.6} />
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
                className="transition-all duration-300 cursor-pointer"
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
          <span className="text-[11px] font-medium text-gray-600 dark:text-gray-500">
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
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.color }} />
              <span className="text-gray-700 dark:text-gray-300">{item.label}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-gray-900 dark:text-white">{item.count}</span>
              <span className="text-gray-600 dark:text-gray-500">({item.percent}%)</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}