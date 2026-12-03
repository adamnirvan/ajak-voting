"use client";

import { Loader2 } from "lucide-react";

export default function LoadingState({
  label = "MEMUAT DATA...",
  fullScreen = false,
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-3 text-[#AAA3BB] ${
        fullScreen ? "min-h-screen bg-[#0D0A19]" : "min-h-[420px]"
      }`}
    >
      <Loader2 size={24} className="animate-spin text-[#A783FF]" />
      <span className="font-mono text-xs tracking-[0.16em] text-[#777087]">
        {label}
      </span>
    </div>
  );
}
