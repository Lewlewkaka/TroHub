import React, { useEffect, useState } from "react";

const DATA_MAU = [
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

export default function RevenueChart({
  data: propData,
  endpoint = "/admin/dashboard/chart",
}) {
  const [data, setData] = useState(propData || DATA_MAU);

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
          const formattedData = d.map(item => ({
            month: item.month || item.thang || "N/A",
            revenue: Number(item.revenue || item.doanh_thu || 0),
            expenses: Number(item.expenses || item.chi_phi || 0)
          }));
          setData(formattedData);
        } else {
          setData(DATA_MAU);
        }
      })
      .catch((err) => {
        console.error("Lỗi load chart:", err);
      });
  }, [propData, endpoint]);

  if (!data || data.length === 0) {
    return (
      <div className="rounded-md bg-white dark:bg-neutral-900 p-6 shadow-sm border border-gray-100 dark:border-neutral-800">
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
          Doanh thu & Chi phí
        </h2>
        <p className="text-center py-10 text-gray-600 dark:text-gray-500 text-sm">
          Chưa có dữ liệu doanh thu
        </p>
      </div>
    );
  }

  const maxValue = Math.max(
    ...data.map((item) => Math.max(item.revenue || 0, item.expenses || 0)),
    1
  );
  const hasExpenses = data.some((item) => Number(item.expenses) > 0);

  return (
    <div className="rounded-md bg-white dark:bg-neutral-900 p-6 shadow-sm border border-gray-100 dark:border-neutral-800">
      
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center justify-between mb-6">
        <div>
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">
            Doanh thu & Chi phí
          </h2>
          <p className="text-xs text-gray-600 dark:text-gray-500">
            Tổng quan tình hình thu chi các tháng
          </p>
        </div>

        
        <div className="flex items-center gap-4 text-xs font-medium">
          <div className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-[#61afef]" />
            <span className="text-gray-600 dark:text-gray-300">Doanh thu</span>
          </div>
          {hasExpenses && (
            <div className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full bg-[#8296d2]/40 dark:bg-[#8296d2]/50" />
              <span className="text-gray-600 dark:text-gray-300">Chi phí</span>
            </div>
          )}
        </div>
      </div>

      
      <div className="h-64 w-full flex items-end justify-between gap-2 sm:gap-4 pt-8 border-b border-gray-100 dark:border-neutral-800">
        {data.map((item, index) => {
          const revenueHeight = `${((item.revenue || 0) / maxValue) * 100}%`;
          const expensesHeight = `${((item.expenses || 0) / maxValue) * 100}%`;

          return (
            <div
              key={index}
              className="flex flex-col items-center flex-1 h-full justify-end group"
            >
              <div className="flex items-end gap-1 w-full justify-center h-full">
                
                <div
                  style={{ height: revenueHeight }}
                  className="w-3 sm:w-4 bg-[#61afef] rounded-t-md transition-all duration-300 group-hover:bg-[#61afef]/80 relative"
                >
                  <span className="absolute -top-7 left-1/2 -translate-x-1/2 hidden group-hover:block rounded bg-neutral-900 dark:bg-neutral-800 dark:border dark:border-neutral-700 px-1.5 py-0.5 text-[10px] text-white z-10 whitespace-nowrap">
                    {item.revenue}tr
                  </span>
                </div>

                
                {hasExpenses && (
                  <div
                    style={{ height: expensesHeight }}
                    className="w-3 sm:w-4 bg-[#8296d2]/40 dark:bg-[#8296d2]/50 rounded-t-md transition-all duration-300 group-hover:bg-[#8296d2]/60 dark:group-hover:bg-[#8296d2]/70 relative"
                  >
                    <span className="absolute -top-7 left-1/2 -translate-x-1/2 hidden group-hover:block rounded bg-neutral-900 dark:bg-neutral-800 dark:border dark:border-neutral-700 px-1.5 py-0.5 text-[10px] text-white z-10 whitespace-nowrap">
                      {item.expenses}tr
                    </span>
                  </div>
                )}
              </div>

              
              <span className="mt-3 text-xs text-gray-600 dark:text-gray-500 group-hover:text-gray-900 dark:group-hover:text-gray-200 font-medium">
                {item.month}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}