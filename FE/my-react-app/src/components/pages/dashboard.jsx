import React from "react";
import StatCard from "../Dashboard/Stat";
import RevenueChart from "../Dashboard/Chart";
import CategoryChart from "../Dashboard/CategoryChart";
import RecentOrdersTable from "../Dashboard/RecentOrdersTable";
import ActivityFeed from "../Dashboard/ActivityFeed";
import QuickActions from "../Dashboard/QuickActions";
import AlertsBanner from "../Dashboard/AlertsBanner";

export default function Dashboard() {
  return (
    <div className="space-y-6">
      {/* 0. TẦNG CẢNH BÁO NHANH */}
      <AlertsBanner />

      {/* 1. TẦNG CARD THỐNG KÊ (4 CỘT BẰNG NHAU) */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Revenue"
          value="$124,563"
          change="+12.5%"
          isIncrease={true}
          icon="$"
          iconBg="bg-emerald-50 text-emerald-500 dark:bg-emerald-950/50 dark:text-emerald-400"
          lineColor="bg-emerald-500"
        />

        <StatCard
          title="Active Users"
          value="8,549"
          change="+8.2%"
          isIncrease={true}
          icon="👥"
          iconBg="bg-blue-50 text-blue-500 dark:bg-blue-950/50 dark:text-blue-400"
          lineColor="bg-blue-500"
        />

        <StatCard
          title="Total Orders"
          value="2,847"
          change="+15.3%"
          isIncrease={true}
          icon="🛒"
          iconBg="bg-purple-50 text-purple-500 dark:bg-purple-950/50 dark:text-purple-400"
          lineColor="bg-purple-500"
        />

        <StatCard
          title="Page Views"
          value="45,892"
          change="-2.1%"
          isIncrease={false}
          icon="👁️"
          iconBg="bg-amber-50 text-amber-500 dark:bg-amber-950/50 dark:text-amber-400"
          lineColor="bg-amber-500"
        />
      </div>

      {/* THAO TÁC NHANH */}
      <QuickActions />

      {/* 2. TẦNG BIỂU ĐỒ (TỶ LỆ 2 : 1) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* <RevenueChart /> (Chiếm 2/3) */}
        <div className="lg:col-span-2">
          <RevenueChart />
        </div>

        {/* <CategoryChart /> (Chiếm 1/3) */}
        <div className="lg:col-span-1">
          <CategoryChart />
        </div>
      </div>

      {/* 3. TẦNG DỮ LIỆU BẢNG & FEED (TỶ LỆ 2 : 1) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* <RecentOrdersTable /> (Chiếm 2/3) */}
        <div className="lg:col-span-2">
          <RecentOrdersTable />
        </div>

        {/* <ActivityFeed /> (Chiếm 1/3) */}
        <div className="lg:col-span-1">
          <ActivityFeed />
        </div>
      </div>
    </div>
  );
}
