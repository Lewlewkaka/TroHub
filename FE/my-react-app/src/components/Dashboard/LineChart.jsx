import React, { useEffect, useMemo, useState } from "react";

const FALLBACK_DATA = [
  { month: "T1", revenue: 45, expenses: 30 },
  { month: "T2", revenue: 52, expenses: 35 },
  { month: "T3", revenue: 61, expenses: 40 },
  { month: "T4", revenue: 58, expenses: 38 },
  { month: "T5", revenue: 68, expenses: 45 },
  { month: "T6", revenue: 72, expenses: 48 },
  { month: "T7", revenue: 80, expenses: 52 },
];

const chartCache = new Map();
const chartPromises = new Map();

function fetchChart(endpoint, token) {
  if (chartCache.has(endpoint)) return Promise.resolve(chartCache.get(endpoint));
  if (chartPromises.has(endpoint)) return chartPromises.get(endpoint);

  const promise = fetch(`http://localhost:8000${endpoint}`, {
    headers: { Authorization: `Bearer ${token}` },
  })
    .then((r) => {
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return r.json();
    })
    .then((raw) => {
      const chartData = Array.isArray(raw)
        ? raw
        : raw?.chart || raw?.revenueChart || raw?.data || [];
      chartCache.set(endpoint, chartData);

      setTimeout(() => {
        chartCache.delete(endpoint);
        chartPromises.delete(endpoint);
      }, 30000);

      return chartData;
    })
    .catch((err) => {
      chartPromises.delete(endpoint);
      throw err;
    });

  chartPromises.set(endpoint, promise);
  return promise;
}

function niceStep(raw) {
  if (!raw || raw <= 0) return 1;
  const magnitude = Math.pow(10, Math.floor(Math.log10(raw)));
  const residual = raw / magnitude;
  const nice =
    residual <= 1 ? 1 : residual <= 2 ? 2 : residual <= 2.5 ? 2.5 : residual <= 5 ? 5 : 10;
  return nice * magnitude;
}

function buildSmoothPath(points) {
  if (!points.length) return "";
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;

  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] || points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] || p2;

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;

    d += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`;
  }
  return d;
}

const trimNumber = (value) => Number(Number(value).toFixed(1)).toString();

const formatMoney = (value) => {
  const v = Number(value) || 0;
  if (v === 0) return "0";
  if (v >= 1000) return `${trimNumber(v / 1000)}B`;
  return `${trimNumber(v)}tr`;
};

export default function RevenueLineChart({
  data: propData,
  endpoint = "/admin/dashboard/chart",
}) {
  const [data, setData] = useState(propData || FALLBACK_DATA);
  const [activeIndex, setActiveIndex] = useState(null);

  useEffect(() => {
    if (propData) {
      setData(propData);
      return;
    }

    let token = null;
    const userStr = localStorage.getItem("trohub_user");

    if (userStr) {
      try {
        const parsedData = JSON.parse(userStr);
        token = parsedData?.access_token || parsedData?.token;
      } catch (error) {
        token = userStr;
      }
    }

    if (!token) return;

    fetchChart(endpoint, token)
      .then((d) => {
        if (Array.isArray(d) && d.length > 0) {
          const formattedData = d.map((item) => ({
            month: item.month || item.thang || "N/A",
            revenue: Number(item.revenue || item.doanh_thu || 0),
            expenses: Number(item.expenses || item.chi_phi || 0),
          }));
          setData(formattedData);
        } else {
          setData(FALLBACK_DATA);
        }
      })
      .catch((err) => {
        console.error("Lỗi load chart:", err);
      });
  }, [propData, endpoint]);

  const hasExpenses = useMemo(
    () => data.some((item) => Number(item.expenses) > 0),
    [data]
  );

  const WIDTH = 1000;
  const HEIGHT = 220;
  const padding = { top: 12, right: 18, bottom: 30, left: 56 };
  const plotW = WIDTH - padding.left - padding.right;
  const plotH = HEIGHT - padding.top - padding.bottom;

  const maxRaw = Math.max(
    ...data.map((item) =>
      Math.max(Number(item.revenue) || 0, hasExpenses ? Number(item.expenses) || 0 : 0)
    ),
    1
  );
  const step = niceStep(maxRaw / 5);
  const topValue = Math.ceil(maxRaw / step) * step;
  const tickCount = Math.max(1, Math.round(topValue / step));
  const ticks = Array.from(
    { length: tickCount + 1 },
    (_, index) => topValue - index * step
  );

  const xFor = (index) =>
    padding.left + (data.length === 1 ? plotW / 2 : (index / (data.length - 1)) * plotW);
  const yFor = (value) =>
    padding.top + plotH - (Math.max(0, Number(value) || 0) / topValue) * plotH;

  const revenuePoints = data.map((item, index) => ({
    x: xFor(index),
    y: yFor(item.revenue),
  }));
  const expensePoints = data.map((item, index) => ({
    x: xFor(index),
    y: yFor(item.expenses),
  }));

  const revenuePath = buildSmoothPath(revenuePoints);
  const expensePath = buildSmoothPath(expensePoints);
  const baseY = padding.top + plotH;
  const areaPath = revenuePoints.length
    ? `${revenuePath} L ${revenuePoints[revenuePoints.length - 1].x} ${baseY} L ${revenuePoints[0].x} ${baseY} Z`
    : "";

  const activePoint = activeIndex !== null ? revenuePoints[activeIndex] : null;
  const activeExpensePoint =
    activeIndex !== null && hasExpenses ? expensePoints[activeIndex] : null;
  const tooltipY =
    activePoint && activeExpensePoint
      ? Math.min(activePoint.y, activeExpensePoint.y)
      : activePoint?.y;
  const tooltipLeft = activePoint
    ? Math.min(88, Math.max(12, (activePoint.x / WIDTH) * 100))
    : 0;
  const tooltipAbove = tooltipY ? tooltipY / HEIGHT > 0.3 : true;

  if (!data || data.length === 0) {
    return (
      <div className="rounded-md border border-gray-100 bg-white p-5 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
        <h2 className="mb-2 text-lg font-bold text-gray-900 dark:text-white">
          Doanh thu theo tháng
        </h2>
        <p className="py-10 text-center text-sm text-gray-400 dark:text-gray-500">
          Chưa có dữ liệu doanh thu
        </p>
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden rounded-md border border-gray-100 bg-white p-5 shadow-sm transition-all duration-300 hover:shadow-xl hover:shadow-gray-200/80 dark:border-neutral-800 dark:bg-neutral-900 dark:hover:shadow-sm">
      <div className="relative">
        <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">
              Doanh thu theo tháng
            </h2>
            <p className="text-xs text-gray-400 dark:text-gray-500">
              Đơn vị: triệu đồng
            </p>
          </div>

          <div className="flex items-center gap-4 text-xs font-medium">
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-neutral-700 dark:bg-neutral-100" />
              <span className="text-gray-600 dark:text-gray-300">Doanh thu</span>
            </div>
            {hasExpenses && (
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-neutral-400 dark:bg-neutral-500" />
                <span className="text-gray-600 dark:text-gray-300">Chi phí</span>
              </div>
            )}
          </div>
        </div>

        <div
          className="relative"
          onMouseLeave={() => setActiveIndex(null)}
        >
          <svg
            viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
            className="h-auto w-full overflow-visible"
            role="img"
            aria-label="Biểu đồ đường doanh thu theo tháng"
          >
            <defs>
              <linearGradient id="revenueAreaFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#d4d4d4" stopOpacity="0.16" />
                <stop offset="100%" stopColor="#d4d4d4" stopOpacity="0" />
              </linearGradient>
            </defs>

            {ticks.map((tick, index) => {
              const y = padding.top + (index / tickCount) * plotH;
              return (
                <g key={tick}>
                  <line
                    x1={padding.left}
                    y1={y}
                    x2={WIDTH - padding.right}
                    y2={y}
                    className="stroke-neutral-100 dark:stroke-white/[0.06]"
                    strokeWidth="1"
                  />
                  <text
                    x={padding.left - 14}
                    y={y + 4}
                    textAnchor="end"
                    fontSize="11"
                    className="fill-neutral-400 dark:fill-neutral-500"
                  >
                    {formatMoney(tick)}
                  </text>
                </g>
              );
            })}

            {data.map((item, index) => (
              <text
                key={`${item.month}-${index}`}
                x={xFor(index)}
                y={HEIGHT - 14}
                textAnchor="middle"
                fontSize="11"
                className="fill-neutral-400 dark:fill-neutral-500"
              >
                {item.month}
              </text>
            ))}

            {hasExpenses && (
              <path
                d={expensePath}
                fill="none"
                strokeWidth="2"
                strokeDasharray="6 6"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="stroke-neutral-400 dark:stroke-neutral-500 [filter:drop-shadow(0_0_2px_rgba(163,163,163,0.35))] dark:[filter:drop-shadow(0_0_3px_rgba(255,255,255,0.2))]"
              />
            )}

            <path d={areaPath} fill="url(#revenueAreaFill)" className="hidden dark:block" />

            <path
              d={revenuePath}
              fill="none"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="stroke-neutral-800 dark:stroke-neutral-100 [filter:drop-shadow(0_0_2px_rgba(38,38,38,0.25))] dark:[filter:drop-shadow(0_0_4px_rgba(255,255,255,0.35))]"
            />

            {activePoint && (
              <line
                x1={activePoint.x}
                y1={padding.top}
                x2={activePoint.x}
                y2={baseY}
                strokeDasharray="4 5"
                strokeWidth="1"
                className="stroke-neutral-300 dark:stroke-neutral-500/50"
              />
            )}

            {revenuePoints.map((point, index) => (
              <g key={`revenue-point-${index}`}>
                {activeIndex === index && (
                  <circle
                    cx={point.x}
                    cy={point.y}
                    r="11"
                    className="animate-ping fill-none stroke-neutral-400/40 dark:stroke-neutral-200/40"
                    strokeWidth="1.5"
                  />
                )}
                <circle
                  cx={point.x}
                  cy={point.y}
                  r={activeIndex === index ? 5 : 3.5}
                  strokeWidth="2.5"
                  className="fill-white stroke-neutral-800 dark:fill-neutral-950 dark:stroke-neutral-100 [filter:drop-shadow(0_0_2px_rgba(38,38,38,0.3))] dark:[filter:drop-shadow(0_0_4px_rgba(255,255,255,0.4))]"
                />
              </g>
            ))}

            {hasExpenses &&
              expensePoints.map((point, index) => (
                <circle
                  key={`expense-point-${index}`}
                  cx={point.x}
                  cy={point.y}
                  r={activeIndex === index ? 4 : 2.5}
                  strokeWidth="2"
                  className="fill-white stroke-neutral-400 dark:fill-neutral-950 dark:stroke-neutral-500 dark:[filter:drop-shadow(0_0_3px_rgba(255,255,255,0.2))]"
                />
              ))}

            {data.map((item, index) => {
              const slot = data.length > 1 ? plotW / (data.length - 1) : plotW;
              const x = xFor(index);
              const left = Math.max(padding.left, x - slot / 2);
              const right = Math.min(WIDTH - padding.right, x + slot / 2);
              return (
                <rect
                  key={`hitbox-${index}`}
                  x={left}
                  y={padding.top}
                  width={Math.max(1, right - left)}
                  height={plotH}
                  fill="transparent"
                  onMouseEnter={() => setActiveIndex(index)}
                  onTouchStart={() => setActiveIndex(index)}
                />
              );
            })}
          </svg>

          {activeIndex !== null && activePoint && (
            <div
              className="pointer-events-none absolute z-10 rounded border border-neutral-200 bg-white/95 px-3 py-2 text-xs shadow-lg backdrop-blur transition-all duration-150 dark:border-neutral-700 dark:bg-neutral-900/95"
              style={{
                left: `${tooltipLeft}%`,
                top: `${(tooltipY / HEIGHT) * 100}%`,
                transform: tooltipAbove
                  ? "translate(-50%, -100%)"
                  : "translate(-50%, 0)",
                marginTop: tooltipAbove ? "-12px" : "12px",
              }}
            >
              <p className="mb-1 font-semibold text-neutral-600 dark:text-neutral-200">
                {data[activeIndex].month}
              </p>
              <div className="flex items-center gap-2 text-neutral-700 dark:text-neutral-100">
                <span className="h-2 w-2 rounded-full bg-neutral-700 dark:bg-neutral-100" />
                Doanh thu: {formatMoney(data[activeIndex].revenue)}
              </div>
              {hasExpenses && (
                <div className="mt-1 flex items-center gap-2 text-neutral-500 dark:text-neutral-400">
                  <span className="h-2 w-2 rounded-full bg-neutral-400 dark:bg-neutral-500" />
                  Chi phí: {formatMoney(data[activeIndex].expenses)}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
