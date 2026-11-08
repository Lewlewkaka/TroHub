import React, { useEffect, useState } from "react";

// Fallback nếu API lỗi hoặc chưa có data
const DATA_MAU = [
  { month: "T1", revenue: 45, expenses: 30 },
  { month: "T2", revenue: 52, expenses: 35 },
  { month: "T3", revenue: 61, expenses: 40 },
  { month: "T4", revenue: 58, expenses: 38 },
  { month: "T5", revenue: 68, expenses: 45 },
  { month: "T6", revenue: 72, expenses: 48 },
  { month: "T7", revenue: 80, expenses: 52 },
];

// Cache promise — tránh fetch nhiều lần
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
    // Nếu cha truyền data → dùng luôn, không fetch
    if (propData) {
      setData(propData);
      return;
    }

    // FIX: Bắt lỗi JSON.parse an toàn
    let token = null;
    const userStr = localStorage.getItem("trohub_user");
    
    if (userStr) {
      try {
        const parsedData = JSON.parse(userStr);
        token = parsedData?.access_token || parsedData?.token;
      } catch (error) {
        // Nếu userStr không phải JSON, lấy luôn chuỗi đó làm token (phòng trường hợp lưu plain text)
        token = userStr; 
      }
    }

    if (!token) return;

    fetchChart(endpoint, token)
      .then((d) => {
        if (Array.isArray(d) && d.length > 0) {
          // Format lại dữ liệu đề phòng BE trả về số quá lớn (VD: 45000000 thay vì 45) hoặc lệch tên biến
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
        // Giữ mock data nếu lỗi
      });
  }, [propData, endpoint]);

  // Guard: nếu data rỗng
  if (!data || data.length === 0) {
    return (
      <div className="rounded-2xl bg-white dark:bg-neutral-900 p-6 shadow-sm border border-gray-100 dark:border-neutral-800">
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
          Doanh thu & Chi phí
        </h2>
        <p className="text-center py-10 text-gray-400 dark:text-gray-500 text-sm">
          Chưa có dữ liệu doanh thu
        </p>
      </div>
    );
  }

  // maxValue ≥ 1 để tránh chia 0
  const maxValue = Math.max(
    ...data.map((item) => Math.max(item.revenue || 0, item.expenses || 0)),
    1
  );

  return (
    <div className="rounded-2xl bg-white dark:bg-neutral-900 p-6 shadow-sm border border-gray-100 dark:border-neutral-800 hover:shadow-xl hover:shadow-gray-200/80 dark:hover:shadow-gray-950/60 hover:scale-[1.02] transition-all duration-300 ease-out">
      {/* Title & Legend */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center justify-between mb-6">
        <div>
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">
            Doanh thu & Chi phí
          </h2>
          <p className="text-xs text-gray-400 dark:text-gray-500">
            Tổng quan tình hình thu chi các tháng
          </p>
        </div>

        {/* Chú thích màu */}
        <div className="flex items-center gap-4 text-xs font-medium">
          <div className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-blue-600" />
            <span className="text-gray-600 dark:text-gray-300">Doanh thu</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-indigo-200 dark:bg-indigo-400/50" />
            <span className="text-gray-600 dark:text-gray-300">Chi phí</span>
          </div>
        </div>
      </div>

      {/* Khung chứa biểu đồ cột dựng bằng Tailwind */}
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
                {/* Cột Doanh thu */}
                <div
                  style={{ height: revenueHeight }}
                  className="w-3 sm:w-4 bg-blue-600 rounded-t-md transition-all duration-300 group-hover:bg-blue-700 dark:group-hover:bg-blue-500 relative"
                >
                  <span className="absolute -top-7 left-1/2 -translate-x-1/2 hidden group-hover:block rounded bg-neutral-900 dark:bg-neutral-800 dark:border dark:border-neutral-700 px-1.5 py-0.5 text-[10px] text-white z-10 whitespace-nowrap">
                    {item.revenue}tr
                  </span>
                </div>

                {/* Cột Chi phí */}
                <div
                  style={{ height: expensesHeight }}
                  // FIX: Đã thêm 'bg-' vào class dark:group-hover:bg-indigo-400/70
                  className="w-3 sm:w-4 bg-indigo-200 dark:bg-indigo-400/50 rounded-t-md transition-all duration-300 group-hover:bg-indigo-300 dark:group-hover:bg-indigo-400/70 relative"
                >
                  <span className="absolute -top-7 left-1/2 -translate-x-1/2 hidden group-hover:block rounded bg-neutral-900 dark:bg-neutral-800 dark:border dark:border-neutral-700 px-1.5 py-0.5 text-[10px] text-white z-10 whitespace-nowrap">
                    {item.expenses}tr
                  </span>
                </div>
              </div>

              {/* Nhãn Tháng */}
              <span className="mt-3 text-xs text-gray-400 dark:text-gray-500 group-hover:text-gray-900 dark:group-hover:text-gray-200 font-medium">
                {item.month}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}