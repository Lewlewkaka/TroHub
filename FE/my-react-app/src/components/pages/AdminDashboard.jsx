import React from "react";
import { Building2, Users, DoorOpen, Wallet } from "lucide-react";
import StatCard from "../Dashboard/Stat";
import RevenueChart from "../Dashboard/Chart";
import CategoryChart from "../Dashboard/CategoryChart";
import AdminAlertsBanner from "../Dashboard/AdminAlertsBanner";
import AdminQuickActions from "../Dashboard/AdminQuickActions";
import NewLandlordsTable from "../Dashboard/NewLandlordsTable";

// Hiển thị đúng số tiền để khớp trang dòng tiền (trước đây rút gọn 19.355.000 -> 19.4M
// nhìn như bị lệch).
const formatMoney = (amount) => {
  const value = Number(amount) || 0;
  return value.toLocaleString("vi-VN") + " đ";
};

export default function AdminDashboard() {
  return (
    <div className="space-y-6">
      <AdminAlertsBanner />

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="TỔNG CHỦ TRỌ"
          endpoint="/admin/dashboard/stats"
          field="totalLandlords"
          icon={Building2}
          lineColor="bg-[#61afef]"
        />
        <StatCard
          title="TỔNG KHÁCH THUÊ"
          endpoint="/admin/dashboard/stats"
          field="totalTenants"
          icon={Users}
          lineColor="bg-[#c678dd]"
        />
        <StatCard
          title="TỔNG PHÒNG"
          endpoint="/admin/dashboard/stats"
          field="totalRooms"
          icon={DoorOpen}
          lineColor="bg-[#98c379]"
        />
        <StatCard
          title="DOANH THU THÁNG"
          endpoint="/admin/dashboard/stats"
          field="monthlyRevenue"
          icon={Wallet}
          lineColor="bg-[#e5c07b]"
          formatter={formatMoney}
        />
      </div>

      <AdminQuickActions />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <RevenueChart />
        </div>
        <div className="lg:col-span-1">
          <CategoryChart />
        </div>
      </div>

      <NewLandlordsTable />
    </div>
  );
}
