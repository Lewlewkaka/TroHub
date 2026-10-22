import React from "react";
import HomeContent from "./HomeContent";

export default function HomePage({ user }) {
  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-800 font-sans antialiased selection:bg-neutral-900 selection:text-white scroll-smooth">
      <HomeContent user={user} />
    </div>
  );
}
