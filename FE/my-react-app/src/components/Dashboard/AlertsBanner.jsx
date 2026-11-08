import React, { useEffect, useState } from "react";
import { ReceiptText, Calendar, Wrench, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";

const COLOR_STYLES = {
  amber: {
    wrapper:
      "bg-amber-500/10 border-amber-500/20 dark:bg-amber-950/40 dark:border-amber-500/20 dark:shadow-[0_0_18px_-10px_rgba(245,158,11,0.35)]",
    icon: "text-amber-600 dark:text-amber-300 dark:drop-shadow-[0_0_6px_rgba(245,158,11,0.55)]",
    title: "text-slate-900 dark:text-white",
    desc: "text-amber-700/80 dark:text-amber-300/80",
  },
  rose: {
    wrapper:
      "bg-rose-500/10 border-rose-500/20 dark:bg-rose-950/40 dark:border-rose-500/20 dark:shadow-[0_0_18px_-10px_rgba(244,63,94,0.35)]",
    icon: "text-rose-600 dark:text-rose-300 dark:drop-shadow-[0_0_6px_rgba(244,63,94,0.55)]",
    title: "text-slate-900 dark:text-white",
    desc: "text-rose-700/80 dark:text-rose-300/80",
  },
  blue: {
    wrapper:
      "bg-blue-500/10 border-blue-500/20 dark:bg-blue-950/40 dark:border-blue-500/20 dark:shadow-[0_0_18px_-10px_rgba(59,130,246,0.35)]",
    icon: "text-blue-600 dark:text-blue-300 dark:drop-shadow-[0_0_6px_rgba(59,130,246,0.55)]",
    title: "text-slate-900 dark:text-white",
    desc: "text-blue-700/80 dark:text-blue-300/80",
  },
};

const formatCurrency = (amount) =>
  `${new Intl.NumberFormat("vi-VN").format(Math.round(amount || 0))}đ`;

export default function AlertsBanner() {
  const [alerts, setAlerts] = useState({
    openTickets: 0,
    unpaidInvoices: 0,
    unpaidAmount: 0,
    expiringContracts: 0,
  });

  useEffect(() => {
    const userStr = localStorage.getItem("trohub_user");
    const userData = userStr ? JSON.parse(userStr) : null;
    const token = userData?.access_token;

    if (!token) return;

    fetch("http://localhost:8000/landlord/dashboard/alerts", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => setAlerts(data.alerts || data))
      .catch((err) => console.error("Lỗi load alerts:", err));
  }, []);

  const items = [
    {
      id: 1,
      title: `${alerts.unpaidInvoices} hóa đơn chưa thanh toán`,
      detail: `${formatCurrency(alerts.unpaidAmount)} chưa thu`,
      icon: ReceiptText,
      color: "rose",
      link: "/invoices",
    },
    {
      id: 2,
      title: `${alerts.expiringContracts} hợp đồng sắp hết hạn`,
      detail: "Trong 30 ngày tới",
      icon: Calendar,
      color: "amber",
      link: "/contracts",
    },
    {
      id: 3,
      title: `${alerts.openTickets} ticket chưa xử lý`,
      detail: "Cần phản hồi khách thuê",
      icon: Wrench,
      color: "blue",
      link: "/tickets",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {items.map((item) => {
        const Icon = item.icon;
        const styles = COLOR_STYLES[item.color] || COLOR_STYLES.blue;
        return (
          <Link
            key={item.id}
            to={item.link}
            className={`flex items-center gap-4 p-4 rounded-md border transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md cursor-pointer group ${styles.wrapper}`}
          >
            <Icon
              className={`h-6 w-6 shrink-0 transition-transform group-hover:scale-110 ${styles.icon}`}
              strokeWidth={1.6}
            />
            <div className="min-w-0 flex-1">
              <h4 className={`text-sm font-bold truncate ${styles.title}`}>
                {item.title}
              </h4>
              <p className={`text-xs font-medium mt-0.5 truncate ${styles.desc}`}>
                {item.detail}
              </p>
            </div>
            <ChevronRight className="h-4 w-4 shrink-0 text-slate-400 dark:text-neutral-500 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        );
      })}
    </div>
  );
}
