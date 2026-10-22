import React from "react";
import HomeHeader from "../layouts/HomeHeader";
import HomeContent from "./HomeContent";

export default function HomePage({ user, onLogout }) {
  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-800 font-sans antialiased selection:bg-neutral-900 selection:text-white scroll-smooth">
      <HomeHeader user={user} onLogout={onLogout} />
      <HomeContent user={user}/>
    </div>
  );
}