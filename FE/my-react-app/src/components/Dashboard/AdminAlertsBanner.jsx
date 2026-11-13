import React, { useEffect, useState } from "react";
import { UserPlus, Ticket, Clock } from "lucide-react";
import AlertTile from "./AlertTile";

export default function AdminAlertsBanner() {
  const [alerts, setAlerts] = useState({
    pendingLandlords: 0,
    openTickets: 0,
    expiringSubscriptions: 0,
  });

  useEffect(() => {
    const userStr = localStorage.getItem("trohub_user");
    const userData = userStr ? JSON.parse(userStr) : null;
    const token = userData?.access_token;

    if (!token) return;

    fetch("http://localhost:8000/admin/dashboard/alerts", {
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
      title: `${alerts.pendingLandlords} Landlord chờ duyệt`,
      desc: "Cần xác minh CCCD & Giấy phép",
      icon: UserPlus,
      tone: "amber",
    },
    {
      id: 2,
      title: `${alerts.openTickets} Ticket chưa xử lý`,
      desc: "Lỗi thanh toán & Báo cáo vi phạm",
      icon: Ticket,
      tone: "rose",
    },
    {
      id: 3,
      title: `${alerts.expiringSubscriptions} Gói cước sắp hết hạn`,
      desc: "Cần gửi email nhắc gia hạn",
      icon: Clock,
      tone: "blue",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      {items.map((item) => (
        <AlertTile
          key={item.id}
          icon={item.icon}
          title={item.title}
          desc={item.desc}
          tone={item.tone}
        />
      ))}
    </div>
  );
}
