import React from "react";
import { Outlet } from "react-router-dom";
import HomeHeader from "./HomeHeader";
import HomeFooter from "./HomeFooter";

export default function HomeLayout({ onLogout }) {
  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950 text-neutral-800 dark:text-gray-100 font-sans antialiased selection:bg-neutral-900 selection:text-white scroll-smooth transition-colors duration-200">
      <HomeHeader onLogout={onLogout} />
      <Outlet />
      <HomeFooter />
    </div>
  );
}
