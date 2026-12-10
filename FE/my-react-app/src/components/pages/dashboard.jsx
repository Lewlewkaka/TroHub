import React from "react";
import { Building2, DoorOpen, Percent, Wallet } from "lucide-react";
import StatCard from "../Dashboard/Stat";
import RevenueLineChart from "../Dashboard/LineChart";
import QuickActions from "../Dashboard/QuickActions";
import AlertsBanner from "../Dashboard/AlertsBanner";
import RoundChart from "../Dashboard/RoundChart4Landlord";

// Hiển thị đúng số tiền để khớp trang dòng tiền (không rút gọn kiểu 19.4M).
const formatMoney = (amount) => {
  const value = Number(amount) || 0;
  return value.toLocaleString("vi-VN") + " đ";
};

const formatPercent = (value) => `${value ?? 0}%`;

export default function Dashboard() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="TỔNG DÃY NHÀ"
          endpoint="/landlord/dashboard/stats"
          field="totalHouses"
          icon={Building2}
          lineColor="bg-[#61afef]"
        />
        <StatCard
          title="SỐ PHÒNG ĐANG ĐƯỢC THUÊ"
          endpoint="/landlord/dashboard/stats"
          field="rentedRooms"
          icon={DoorOpen}
          lineColor="bg-[#98c379]"
        />
        <StatCard
          title="TỶ LỆ LẤP ĐẦY"
          endpoint="/landlord/dashboard/stats"
          field="occupancyRate"
          icon={Percent}
          lineColor="bg-[#c678dd]"
          formatter={formatPercent}
        />
        <StatCard
          title="DOANH THU THÁNG"
          endpoint="/landlord/dashboard/revenue"
          field="currentMonth"
          icon={Wallet}
          lineColor="bg-[#e5c07b]"
          formatter={formatMoney}
        />
      </div>

      <QuickActions />

      <AlertsBanner />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <RevenueLineChart endpoint="/landlord/dashboard/revenue" />
        </div>
        <div className="lg:col-span-1">
          <RoundChart />
        </div>
      </div>
    </div>
  );
}
