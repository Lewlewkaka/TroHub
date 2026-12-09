import React, { useEffect, useState } from "react";
import { UserPlus, Ticket, Clock } from "lucide-react";
import AlertTile from "./AlertTile";
import api from "../util/api";

const EMPTY_ALERTS = {
  pendingLandlords: 0,
  openTickets: 0,
  expiringSubscriptions: 0,
};

export default function AdminAlertsBanner() {
  const [alerts, setAlerts] = useState(EMPTY_ALERTS);

  useEffect(() => {
    let mounted = true;

    // api.get tự đọc token + tự báo lỗi, không cần JSON.parse localStorage tay
    api
      .get("/admin/dashboard/alerts")
      .then((data) => {
        if (!mounted) return;
        setAlerts({ ...EMPTY_ALERTS, ...(data?.alerts || data) });
      })
      .catch((err) => console.error("Lỗi load alerts:", err.message));

    return () => {
      mounted = false;
    };
  }, []);

  const items = [
    {
      id: 1,
      title: `${alerts.pendingLandlords} chủ trọ chờ duyệt`,
      desc: "Cần xác minh CCCD & Giấy phép",
      icon: UserPlus,
      tone: "amber",
      to: "/admin/usersmanage",
    },
    {
      id: 2,
      title: `${alerts.openTickets} yêu cầu chưa xử lý`,
      desc: "Lỗi thanh toán & Báo cáo vi phạm",
      icon: Ticket,
      tone: "rose",
      to: "/admin/tickets",
    },
    {
      id: 3,
      title: `${alerts.expiringSubscriptions} Gói cước sắp hết hạn`,
      desc: "Cần gửi email nhắc gia hạn",
      icon: Clock,
      tone: "blue",
      to: "/admin/packages",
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
          to={item.to}
        />
      ))}
    </div>
  );
}
