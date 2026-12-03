"use client";

import { CheckCircle2, Volume2 } from "lucide-react";

export default function GiftAnnouncement({
  message,
  accentColor = "#A783FF",
  totalVotes = 0,
  autoplayBlocked = false,
  onManualPlayAudio,
}) {
  return (
    <div className="mt-3 text-center">
      <div className="inline-flex items-center gap-1.5 rounded-md border border-[#32C98B]/35 bg-[#32C98B]/15 px-2.5 py-1 font-mono text-[10px] font-bold tracking-[0.14em] text-[#32C98B]">
        <CheckCircle2 size={12} />
        DUKUNGAN TERKONFIRMASI
      </div>

      <p className="mt-3 font-sans text-sm leading-6 text-[#F7F4FC]">
        {message}
      </p>

      <p
        className="mt-2 font-mono text-base font-bold"
        style={{ color: accentColor }}
      >
        +{totalVotes.toLocaleString("id-ID")} Vote Tercatat
      </p>

      {autoplayBlocked && onManualPlayAudio && (
        <button
          type="button"
          onClick={onManualPlayAudio}
          className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-[#332A49] bg-[#211B38] px-3 py-1.5 text-xs font-medium text-[#C4A9FF] transition-colors hover:border-[#8052E8] hover:text-[#F7F4FC]"
        >
          <Volume2 size={13} />
          Ketuk untuk putar suara & pengumuman
        </button>
      )}
    </div>
  );
}
