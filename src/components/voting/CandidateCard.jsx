"use client";

import { useState } from "react";
import Image from "next/image";
import { Award, Gift, Vote } from "lucide-react";

export default function CandidateCard({
  candidate,
  rank,
  canVote = true,
  onVote,
}) {
  const [imageError, setImageError] = useState(false);
  const isFourthPlace = rank === 4;
  const votes = candidate.totalVotes ?? 0;

  return (
    <article
      className={`group flex flex-col overflow-hidden rounded-2xl border bg-[#19152A] transition-colors duration-200 ${
        isFourthPlace
          ? "border-[#8052E8]/60 hover:border-[#A783FF]"
          : "border-[#332A49] hover:border-[#A783FF]/45"
      }`}
    >
      <div className="relative h-48 w-full overflow-hidden bg-[#121020]">
        {candidate.photoUrl && !imageError ? (
          <Image
            src={candidate.photoUrl}
            alt={candidate.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            onError={() => setImageError(true)}
            className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-b from-[#211B38] to-[#121020]">
            <span className="font-display text-5xl font-bold text-[#332A49]">
              {candidate.name.charAt(0).toUpperCase()}
            </span>
          </div>
        )}

        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#19152A] to-transparent" />

        {isFourthPlace && (
          <span className="absolute left-3.5 top-3.5 inline-flex items-center gap-1.5 rounded-md border border-[#A783FF]/45 bg-[#211B38]/95 px-2.5 py-1 font-mono text-[11px] font-bold tracking-[0.12em] text-[#F7F4FC]">
            <Award size={13} className="text-[#A783FF]" />
            TOP 4
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="line-clamp-1 font-display text-lg font-bold tracking-tight text-[#F7F4FC]">
          {candidate.name}
        </h3>

        <p className="mt-1.5 line-clamp-2 min-h-[40px] font-sans text-sm leading-5 text-[#AAA3BB]">
          {candidate.description || "Belum ada deskripsi kandidat."}
        </p>

        <div className="mt-4 flex items-center justify-between border-t border-[#332A49] pt-3.5">
          <span className="inline-flex items-center gap-1.5 text-xs text-[#AAA3BB]">
            <Vote size={14} className="text-[#A783FF]" />
            Total Vote
          </span>

          <strong className="font-mono text-base font-bold text-[#F7F4FC]">
            {votes.toLocaleString("id-ID")}
          </strong>
        </div>

        <button
          type="button"
          onClick={() => onVote(candidate)}
          disabled={!canVote}
          className={`mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold transition-colors ${
            canVote
              ? "bg-[#8052E8] text-[#F7F4FC] hover:bg-[#9368F0]"
              : "cursor-not-allowed border border-[#332A49] bg-[#211B38] text-[#777087]"
          }`}
        >
          <Gift size={16} strokeWidth={1.85} />
          {canVote ? "Kirim Gift" : "Voting Ditutup"}
        </button>
      </div>
    </article>
  );
}
