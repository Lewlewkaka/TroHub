import React, { useEffect, useState } from "react";
import { UserPlus, Ticket, Clock, ChevronRight } from "lucide-react";

const COLOR_STYLES = {
  amber: {
    wrapper: "bg-amber-500/10 border-amber-500/20 dark:bg-amber-500/10 dark:border-amber-500/20",
    icon: "bg-amber-500/20 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400 ring-amber-500/30",
    title: "text-slate-900 dark:text-white",
    desc: "text-amber-700/80 dark:text-amber-300/80",
  },
  rose: {
    wrapper: "bg-rose-500/10 border-rose-500/20 dark:bg-rose-500/10 dark:border-rose-500/20",
    icon: "bg-rose-500/20 text-rose-600 dark:bg-rose-500/20 dark:text-rose-400 ring-rose-500/30",
    title: "text-slate-900 dark:text-white",
    desc: "text-rose-700/80 dark:text-rose-300/80",
  },
  blue: {
    wrapper: "bg-blue-500/10 border-blue-500/20 dark:bg-blue-500/10 dark:border-blue-500/20",
    icon: "bg-blue-500/20 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400 ring-blue-500/30",
    title: "text-slate-900 dark:text-white",
    desc: "text-blue-700/80 dark:text-blue-300/80",
  },
};

export default function AdminAlertsBanner() {
  // State chứa số liệu từ API
  const [alerts, setAlerts] = useState({
    pendingLandlords: 0,
    openTickets: 0,
    expiringSubscriptions: 0,
  });

  // Gọi API khi component mount
  useEffect(() => {
    const userStr = localStorage.getItem("trohub_user");
    const userData = userStr ? JSON.parse(userStr) : null;
    const token = userData?.access_token;

    if (!token) {
      console.warn("Chưa đăng nhập hoặc không có token");
      return;
    }

    fetch("http://localhost:8000/dashboard/alerts", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => setAlerts(data.alerts || data))
      .catch((err) => console.error("Lỗi load alerts:", err));
  }, []);

  // Build mảng items từ data API
  const items = [
    {
      id: 1,
      title: `${alerts.pendingLandlords} Landlord chờ duyệt`,
      desc: "Cần xác minh CCCD & Giấy phép",
      icon: UserPlus,
      color: "amber",
    },
    {
      id: 2,
      title: `${alerts.openTickets} Ticket chưa xử lý`,
      desc: "Lỗi thanh toán & Báo cáo vi phạm",
      icon: Ticket,
      color: "rose",
    },
    {
      id: 3,
      title: `${alerts.expiringSubscriptions} Gói cước sắp hết hạn`,
      desc: "Cần gửi email nhắc gia hạn",
      icon: Clock,
      color: "blue",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {items.map((alert) => {
        const Icon = alert.icon;
        const styles = COLOR_STYLES[alert.color];
        return (
          <div
            key={alert.id}
            className={`flex items-center gap-4 p-4 rounded-2xl border transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md cursor-pointer group ${styles.wrapper}`}
          >
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl shadow-sm ring-1 transition-transform group-hover:scale-110 ${styles.icon}`}
            >
              <Icon className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <h4 className={`text-sm font-bold truncate ${styles.title}`}>
                {alert.title}
              </h4>
              <p className={`text-xs font-medium mt-0.5 truncate ${styles.desc}`}>
                {alert.desc}
              </p>
            </div>
            <ChevronRight className="h-4 w-4 shrink-0 text-slate-400 dark:text-neutral-500 group-hover:translate-x-0.5 transition-transform" />
          </div>
        );
      })}
    </div>
  );
}