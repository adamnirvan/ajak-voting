"use client";

import Navbar from "@/components/layout/Navbar";

export default function AppShell({ children }) {
  return (
    <div className="flex min-h-screen flex-col bg-[#0D0A19] text-[#F7F4FC]">
      <Navbar />
      <div className="flex-1 pb-20 md:pb-0">{children}</div>
    </div>
  );
}
