import React, { useEffect, useState } from "react";
import { ReceiptText, Calendar, Wrench } from "lucide-react";
import AlertTile from "./AlertTile";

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
      title: `${alerts.unpaidInvoices} hóa đơn chưa thanh toán tháng này`,
      detail: `${formatCurrency(alerts.unpaidAmount)} chưa thu`,
      icon: ReceiptText,
      tone: "rose",
      link: "/invoices",
    },
    {
      id: 2,
      title: `${alerts.expiringContracts} hợp đồng sắp hết hạn`,
      detail: "Trong 30 ngày tới",
      icon: Calendar,
      tone: "amber",
      link: "/contracts",
    },
    {
      id: 3,
      title: `${alerts.openTickets} yêu cầu chưa xử lý`,
      detail: "Cần phản hồi khách thuê",
      icon: Wrench,
      tone: "blue",
      link: "/tickets",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      {items.map((item) => (
        <AlertTile
          key={item.id}
          to={item.link}
          icon={item.icon}
          title={item.title}
          desc={item.detail}
          tone={item.tone}
        />
      ))}
    </div>
  );
}
