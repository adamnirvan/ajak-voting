"use client";

import { AlertCircle, RefreshCw } from "lucide-react";

export default function ErrorState({
  message = "Terjadi kesalahan saat memuat data.",
  onRetry,
  fullScreen = false,
}) {
  return (
    <div
      className={`flex items-center justify-center px-5 ${
        fullScreen ? "min-h-screen bg-[#0D0A19]" : "min-h-[360px]"
      }`}
    >
      <div className="w-full max-w-md rounded-2xl border border-[#E66B79]/30 bg-[#19152A] p-6 text-center shadow-[0_20px_50px_-20px_rgba(0,0,0,0.8)]">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-[#E66B79]/30 bg-[#E66B79]/10 text-[#E66B79]">
          <AlertCircle size={22} />
        </div>
        <p className="font-sans text-sm leading-6 text-[#F7F4FC]">{message}</p>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#8052E8] px-5 py-2.5 text-xs font-semibold text-[#F7F4FC] transition-colors hover:bg-[#9368F0]"
          >
            <RefreshCw size={14} />
            Coba lagi
          </button>
        )}
      </div>
    </div>
  );
}
