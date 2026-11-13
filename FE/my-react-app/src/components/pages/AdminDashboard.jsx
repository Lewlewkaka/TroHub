import React from "react";
import { Building2, Users, DoorOpen, Wallet } from "lucide-react";
import StatCard from "../Dashboard/Stat";
import RevenueChart from "../Dashboard/Chart";
import CategoryChart from "../Dashboard/CategoryChart";
import ActivityFeed from "../Dashboard/ActivityFeed";
import AdminAlertsBanner from "../Dashboard/AdminAlertsBanner";
import AdminQuickActions from "../Dashboard/AdminQuickActions";
import NewLandlordsTable from "../Dashboard/NewLandlordsTable";

const formatCompact = (amount) => {
  if (!amount) return "0";
  if (amount >= 1_000_000_000) return (amount / 1_000_000_000).toFixed(1) + "B";
  if (amount >= 1_000_000) return (amount / 1_000_000).toFixed(1) + "M";
  if (amount >= 1_000) return (amount / 1_000).toFixed(0) + "K";
  return String(amount);
};

export default function AdminDashboard() {
  return (
    <div className="space-y-6">
      <AdminAlertsBanner />

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="TỔNG LANDLORD"
          endpoint="/admin/dashboard/stats"
          field="totalLandlords"
          icon={Building2}
          lineColor="bg-blue-500 dark:bg-[#61afef]"
        />
        <StatCard
          title="TỔNG TENANT"
          endpoint="/admin/dashboard/stats"
          field="totalTenants"
          icon={Users}
          lineColor="bg-purple-500 dark:bg-[#c678dd]"
        />
        <StatCard
          title="TỔNG PHÒNG"
          endpoint="/admin/dashboard/stats"
          field="totalRooms"
          icon={DoorOpen}
          lineColor="bg-emerald-500 dark:bg-[#98c379]"
        />
        <StatCard
          title="DOANH THU THÁNG"
          endpoint="/admin/dashboard/stats"
          field="monthlyRevenue"
          icon={Wallet}
          lineColor="bg-amber-500 dark:bg-[#e5c07b]"
          formatter={formatCompact}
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

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <NewLandlordsTable />
        </div>
        <div className="lg:col-span-1">
          <ActivityFeed />
        </div>
      </div>
    </div>
  );
}
