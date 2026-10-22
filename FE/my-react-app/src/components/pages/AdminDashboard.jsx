import React from "react";
import StatCard from "../Dashboard/Stat";
import RevenueChart from "../Dashboard/Chart";
import CategoryChart from "../Dashboard/CategoryChart";
import ActivityFeed from "../Dashboard/ActivityFeed";
import AdminAlertsBanner from "../Dashboard/AdminAlertsBanner";  // ← BỎ dấu cách cuối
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
          endpoint="/dashboard/stats"
          field="totalLandlords"
          icon="🏠"
          iconBg="bg-blue-50 text-blue-500 dark:bg-blue-950/50 dark:text-blue-400"
          lineColor="bg-blue-500"
        />
        <StatCard
          title="TỔNG TENANT"
          endpoint="/dashboard/stats"
          field="totalTenants"
          icon="👥"
          iconBg="bg-purple-50 text-purple-500 dark:bg-purple-950/50 dark:text-purple-400"
          lineColor="bg-purple-500"
        />
        <StatCard
          title="TỔNG PHÒNG"
          endpoint="/dashboard/stats"
          field="totalRooms"
          icon="🚪"
          iconBg="bg-emerald-50 text-emerald-500 dark:bg-emerald-950/50 dark:text-emerald-400"
          lineColor="bg-emerald-500"
        />
        <StatCard
          title="DOANH THU THÁNG"
          endpoint="/dashboard/stats"
          field="monthlyRevenue"
          icon="💰"
          iconBg="bg-amber-50 text-amber-500 dark:bg-amber-950/50 dark:text-amber-400"
          lineColor="bg-amber-500"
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