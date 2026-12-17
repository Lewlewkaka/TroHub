import React, { useState, useMemo, useEffect } from "react";
import { PieChart as PieIcon } from "lucide-react";

// Chỉ gộp request đang bay, không cache lâu để số liệu luôn mới.
let chartPromise = null;

function fetchRoundChart(token) {
  if (chartPromise) return chartPromise;

  chartPromise = fetch("http://localhost:8000/landlord/dashboard/roundchart", {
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

function formatMoneyShort(value) {
  const amount = Number(value) || 0;
  const fmt = (n) => n.toFixed(1).replace(".", ",");
  if (amount >= 1_000_000_000) return `${fmt(amount / 1_000_000_000)} tỷ`;
  if (amount >= 1_000_000) return `${fmt(amount / 1_000_000)} tr`;
  if (amount >= 1_000) return `${Math.round(amount / 1_000)}K`;
  return new Intl.NumberFormat("vi-VN").format(Math.round(amount));
}

function formatMonth(month) {
  if (!month || !/^\d{4}-\d{2}$/.test(month)) return "";
  const [year, m] = month.split("-");
  return `${m}/${year}`;
}

const TOP_HOUSES = 6;
const DONUT_COLORS = ["#61afef", "#98c379", "#e5c07b", "#c678dd", "#56b6c2", "#e06c75"];
const OTHER_COLOR = "#94a3b8";

function calculateSegments(data, circumference) {
  let accumulated = 0;
  return data.map((item) => {
    const strokeDasharray = `${(item.percent / 100) * circumference} ${circumference}`;
    const strokeDashoffset = -((accumulated / 100) * circumference);
    accumulated += item.percent;
    return { ...item, strokeDasharray, strokeDashoffset };
  });
}

export default function RoundChart({ data: propData, totalRevenue: propTotal }) {
  const [slices, setSlices] = useState(propData || null);
  const [totalRevenue, setTotalRevenue] = useState(propTotal || 0);
  const [totalRooms, setTotalRooms] = useState(0);
  const [billingMonth, setBillingMonth] = useState("");
  const [message, setMessage] = useState("");
  const [activeItem, setActiveItem] = useState(null);
  const [hoveredRow, setHoveredRow] = useState(null);

  useEffect(() => {
    if (propData) {
      setSlices(propData);
      setTotalRevenue(
        propTotal || propData.reduce((s, i) => s + (i.value ?? i.count ?? 0), 0),
      );
      return;
    }

    const userStr = localStorage.getItem("trohub_user");
    const token = userStr ? JSON.parse(userStr)?.access_token : null;
    if (!token) {
      setSlices([]);
      return;
    }

    let mounted = true;
    fetchRoundChart(token)
      .then((d) => {
        if (!mounted) return;
        const list = Array.isArray(d) ? d : d?.slices || [];
        setSlices(list);
        setTotalRevenue(d?.totalRevenue || 0);
        setTotalRooms(d?.totalRooms || 0);
        setBillingMonth(d?.billingMonth || "");
        setMessage(d?.message || "");
      })
      .catch((err) => {
        if (!mounted) return;
        console.error("Lỗi load round chart:", err);
        setSlices([]);
        setMessage("Không tải được dữ liệu");
      });

    return () => {
      mounted = false;
    };
  }, [propData, propTotal]);

  const radius = 60;
  const circumference = 2 * Math.PI * radius;

  const positiveSlices = useMemo(
    () => (slices || []).filter((item) => Number(item.value) > 0),
    [slices],
  );

  const donutSlices = useMemo(() => {
    const total = positiveSlices.reduce(
      (sum, item) => sum + Number(item.value || 0),
      0,
    );

    if (positiveSlices.length <= TOP_HOUSES) {
      return positiveSlices.map((item, index) => ({
        ...item,
        key: item.houseId || item.label,
        color: DONUT_COLORS[index % DONUT_COLORS.length],
      }));
    }

    const top = positiveSlices.slice(0, TOP_HOUSES).map((item, index) => ({
      ...item,
      key: item.houseId || item.label,
      color: DONUT_COLORS[index],
    }));

    const rest = positiveSlices.slice(TOP_HOUSES);
    const restValue = rest.reduce(
      (sum, item) => sum + Number(item.value || 0),
      0,
    );

    return [
      ...top,
      {
        key: "__other__",
        houseId: "__other__",
        label: "Khác",
        value: restValue,
        percent:
          total > 0 ? Math.round((restValue * 10000) / total) / 100 : 0,
        color: OTHER_COLOR,
        isOther: true,
        childCount: rest.length,
      },
    ];
  }, [positiveSlices]);

  const hasOtherSlice = positiveSlices.length > TOP_HOUSES;
  const otherSliceIndex = hasOtherSlice ? TOP_HOUSES : -1;

  const groupIndexForRow = (idx, item) => {
    if (Number(item.value) > 0 && idx < TOP_HOUSES) return idx;
    return hasOtherSlice ? otherSliceIndex : null;
  };

  const rowColor = (idx, item) => {
    if (Number(item.value) > 0 && idx < TOP_HOUSES) {
      return DONUT_COLORS[idx % DONUT_COLORS.length];
    }
    return OTHER_COLOR;
  };

  const segments = useMemo(
    () => calculateSegments(donutSlices, circumference),
    [donutSlices, circumference],
  );

  if (slices === null) {
    return (
      <div className="flex h-full flex-col rounded-md border border-gray-100 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
        <h2 className="mb-2 text-lg font-bold text-gray-900 dark:text-white">
          Hiệu quả theo nhà trọ
        </h2>
        <div className="flex flex-1 items-center justify-center py-10">
          <span className="h-6 w-6 animate-spin rounded-full border-2 border-neutral-200 border-t-neutral-500 dark:border-neutral-700 dark:border-t-neutral-300" />
        </div>
      </div>
    );
  }

  if (slices.length === 0) {
    return (
      <div className="flex h-full flex-col rounded-md border border-gray-100 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
        <h2 className="mb-2 text-lg font-bold text-gray-900 dark:text-white">
          Hiệu quả theo nhà trọ
        </h2>
        <p className="flex-1 py-10 text-center text-sm text-gray-600 dark:text-gray-400">
          {message || "Chưa có dữ liệu"}
        </p>
      </div>
    );
  }

  const activeSlice =
    hoveredRow !== null
      ? slices[hoveredRow]
      : activeItem !== null
        ? donutSlices[activeItem]
        : donutSlices[0];

  return (
    <div className="flex h-full flex-col justify-between rounded-md border border-gray-100 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
      <div className="mb-2 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">
            Hiệu quả theo nhà trọ
          </h2>
          <p className="text-xs text-gray-600 dark:text-gray-500">
            {formatMonth(billingMonth)
              ? `Doanh thu tháng ${formatMonth(billingMonth)}`
              : "Doanh thu theo từng dãy trọ"}
            {totalRooms ? ` · ${totalRooms} phòng` : ""}
          </p>
        </div>
        <PieIcon
          className="h-6 w-6 shrink-0 text-neutral-600 dark:text-neutral-300"
          strokeWidth={1.6}
        />
      </div>

      <div className="relative my-3 flex items-center justify-center">
        <svg className="h-40 w-40 -rotate-90 transform" viewBox="0 0 160 160">
          <circle
            cx="80"
            cy="80"
            r={radius}
            className="stroke-neutral-100 dark:stroke-neutral-800"
            strokeWidth="16"
            fill="transparent"
          />
          {segments.map((item, index) => {
            const isHovered = activeItem === index;
            return (
              <circle
                key={item.key}
                cx="80"
                cy="80"
                r={radius}
                stroke={item.color}
                strokeWidth={isHovered ? "20" : "14"}
                strokeDasharray={item.strokeDasharray}
                strokeDashoffset={item.strokeDashoffset}
                strokeLinecap="butt"
                fill="transparent"
                className="cursor-pointer transition-all duration-300"
                onMouseEnter={() => {
                  setActiveItem(index);
                  setHoveredRow(null);
                }}
                onMouseLeave={() => setActiveItem(null)}
              />
            );
          })}
        </svg>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-8 text-center">
          <span className="text-2xl font-extrabold text-gray-900 dark:text-white">
            {activeSlice?.percent ?? 0}%
          </span>
          <span className="mt-0.5 line-clamp-2 text-[11px] font-medium text-gray-600 dark:text-gray-500">
            {activeSlice?.label ?? "Chưa có"}
          </span>
          <span className="mt-1 text-[11px] font-semibold text-gray-700 dark:text-gray-300">
            {formatMoneyShort(activeSlice?.value)}đ
          </span>
        </div>
      </div>

      <div className="mt-2 space-y-1.5 border-t border-gray-50 pt-3 dark:border-neutral-800">
        {slices.map((item, idx) => {
          const isEmptyHouse = !item.totalRooms && !item.value;
          const isRowActive =
            hoveredRow === idx ||
            (hoveredRow === null &&
              activeItem === idx &&
              idx < TOP_HOUSES &&
              Number(item.value) > 0);

          return (
            <React.Fragment key={item.houseId || item.label}>
              {hasOtherSlice && idx === TOP_HOUSES && (
                <p className="px-2 pb-0.5 pt-1.5 text-[10px] font-semibold uppercase tracking-wider text-gray-400 dark:text-neutral-500">
                  Nhóm Khác · {slices.length - TOP_HOUSES} nhà trọ còn lại
                </p>
              )}
              <div
                className={`flex cursor-pointer items-center justify-between rounded p-2 text-xs transition ${
                  isRowActive
                    ? "bg-gray-50 font-semibold dark:bg-gray-800"
                    : "hover:bg-gray-50/60 dark:hover:bg-gray-800/50"
                }`}
                onMouseEnter={() => {
                  setHoveredRow(idx);
                  setActiveItem(groupIndexForRow(idx, item));
                }}
                onMouseLeave={() => {
                  setHoveredRow(null);
                  setActiveItem(null);
                }}
              >
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                      isEmptyHouse ? "opacity-40" : ""
                    }`}
                    style={{ backgroundColor: rowColor(idx, item) }}
                  />
                  <span
                    className={`truncate ${
                      isEmptyHouse
                        ? "text-gray-600 dark:text-gray-500"
                        : "text-gray-700 dark:text-gray-300"
                    }`}
                  >
                    {item.label}
                  </span>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {isEmptyHouse ? (
                    <span className="text-[11px] font-medium text-gray-600 dark:text-gray-500">
                      Chưa có phòng
                    </span>
                  ) : (
                    <>
                      <span className="font-bold text-gray-900 dark:text-white">
                        {formatMoneyShort(item.value)}đ
                      </span>
                      <span className="text-gray-600 dark:text-gray-500">
                        ({item.percent}%)
                      </span>
                    </>
                  )}
                </div>
              </div>
            </React.Fragment>
          );
        })}
      </div>

      {totalRevenue > 0 && (
        <p className="mt-3 border-t border-gray-50 pt-2 text-right text-[11px] font-medium text-gray-600 dark:border-neutral-800 dark:text-gray-500">
          Tổng doanh thu:{" "}
          <span className="font-bold text-gray-700 dark:text-gray-300">
            {formatMoneyShort(totalRevenue)}đ
          </span>
        </p>
      )}
    </div>
  );
}
