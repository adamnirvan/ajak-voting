"use client";

import { Trophy } from "lucide-react";

export default function EmptyState({
  icon: Icon = Trophy,
  title = "Belum ada data",
  description = "Konten yang tersedia akan tampil di sini.",
  action = null,
}) {
  return (
    <div className="flex min-h-[380px] flex-col items-center justify-center px-4 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-xl border border-[#332A49] bg-[#19152A] text-[#777087]">
        <Icon size={24} strokeWidth={1.6} />
      </div>
      <h2 className="font-display text-xl font-bold text-[#F7F4FC]">
        {title}
      </h2>
      <p className="mt-2 max-w-sm font-sans text-sm leading-6 text-[#AAA3BB]">
        {description}
      </p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
