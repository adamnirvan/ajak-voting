"use client";

import { useState } from "react";
import Image from "next/image";
import { Crown, Gift, Medal, Vote } from "lucide-react";

const PODIUM_STYLES = {
  1: {
    accent: "#D8B76A",
    badgeBg: "bg-[#D8B76A]",
    badgeText: "text-[#141008]",
    border: "border-[#D8B76A]/55",
    surface: "bg-[#211B38]",
    ring: "ring-[#D8B76A]/45",
    glow: "shadow-[0_24px_60px_-20px_rgba(0,0,0,0.85),0_0_32px_-12px_rgba(216,183,106,0.38)]",
    pedestalLabel: "TOP 1",
  },
  2: {
    accent: "#AEB8C6",
    badgeBg: "bg-[#AEB8C6]",
    badgeText: "text-[#0F131A]",
    border: "border-[#AEB8C6]/35",
    surface: "bg-[#19152A]",
    ring: "ring-[#AEB8C6]/35",
    glow: "shadow-[0_16px_40px_-20px_rgba(0,0,0,0.7)]",
    pedestalLabel: "TOP 2",
  },
  3: {
    accent: "#B98260",
    badgeBg: "bg-[#B98260]",
    badgeText: "text-[#170F0A]",
    border: "border-[#B98260]/35",
    surface: "bg-[#19152A]",
    ring: "ring-[#B98260]/35",
    glow: "shadow-[0_16px_40px_-20px_rgba(0,0,0,0.7)]",
    pedestalLabel: "TOP 3",
  },
};

function PodiumCard({
  candidate,
  rank,
  totalArenaVotes,
  canVote,
  onVote,
}) {
  const [imageError, setImageError] = useState(false);
  const style = PODIUM_STYLES[rank] || PODIUM_STYLES[3];
  const isFirst = rank === 1;
  const votes = candidate.totalVotes ?? 0;
  const voteShare =
    totalArenaVotes > 0 ? Math.round((votes / totalArenaVotes) * 100) : 0;

  return (
    <article
      className={`relative flex flex-col overflow-hidden rounded-2xl border ${style.border} ${style.surface} ${style.glow} transition-transform duration-300`}
    >
      <div
        className="h-1 w-full"
        style={{ backgroundColor: style.accent }}
        aria-hidden="true"
      />

      <div
        className={`relative w-full overflow-hidden bg-[#121020] ${
          isFirst ? "h-56 sm:h-64 md:h-72" : "h-44 sm:h-52 md:h-56"
        }`}
      >
        {candidate.photoUrl && !imageError ? (
          <Image
            src={candidate.photoUrl}
            alt={candidate.name}
            fill
            loading="eager"
            sizes={
              isFirst
                ? "(max-width: 768px) 100vw, 380px"
                : "(max-width: 768px) 50vw, 320px"
            }
            onError={() => setImageError(true)}
            className="object-cover object-top"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-b from-[#211B38] to-[#121020]">
            <div
              className={`flex h-20 w-20 items-center justify-center rounded-full bg-[#19152A] font-display text-3xl font-bold ring-2 ${style.ring}`}
              style={{ color: style.accent }}
            >
              {candidate.name.charAt(0).toUpperCase()}
            </div>
          </div>
        )}

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#19152A] via-transparent to-[#0D0A19]/45" />

        <div className="absolute left-3.5 top-3.5 flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 font-mono text-[11px] font-bold tracking-[0.12em] ${style.badgeBg} ${style.badgeText}`}
          >
            {isFirst ? (
              <Crown size={13} strokeWidth={2.2} />
            ) : (
              <Medal size={13} strokeWidth={2.2} />
            )}
            {style.pedestalLabel}
          </span>
        </div>

        {totalArenaVotes > 0 && (
          <span className="absolute right-3.5 top-3.5 rounded-md border border-[#332A49] bg-[#0D0A19]/85 px-2 py-1 font-mono text-[11px] text-[#F7F4FC]">
            {voteShare}%
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-start justify-between gap-2">
          <h3
            className={`line-clamp-1 font-display font-bold tracking-tight text-[#F7F4FC] ${
              isFirst ? "text-xl sm:text-2xl" : "text-lg sm:text-xl"
            }`}
          >
            {candidate.name}
          </h3>

          <span
            className="shrink-0 font-mono text-xs font-bold"
            style={{ color: style.accent }}
          >
            #{rank}
          </span>
        </div>

        {candidate.description && (
          <p className="mt-1.5 line-clamp-2 min-h-[36px] text-xs leading-5 text-[#AAA3BB] sm:text-sm">
            {candidate.description}
          </p>
        )}

        <div className="mt-4 flex items-center justify-between rounded-xl border border-[#332A49] bg-[#121020] px-3.5 py-2.5">
          <span className="inline-flex items-center gap-1.5 text-xs text-[#AAA3BB]">
            <Vote size={14} className="text-[#A783FF]" />
            Total Vote
          </span>
          <strong
            className="font-mono text-base font-bold sm:text-lg"
            style={{ color: style.accent }}
          >
            {votes.toLocaleString("id-ID")}
          </strong>
        </div>

        <button
          type="button"
          onClick={() => onVote(candidate)}
          disabled={!canVote}
          className={`mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl py-3 text-xs font-semibold transition-all sm:text-sm ${
            canVote
              ? isFirst
                ? "bg-[#8052E8] text-[#F7F4FC] shadow-[0_0_24px_-4px_rgba(128,82,232,0.6)] hover:bg-[#9368F0]"
                : "border border-[#332A49] bg-[#211B38] text-[#F7F4FC] hover:border-[#8052E8] hover:bg-[#8052E8]"
              : "cursor-not-allowed border border-[#332A49] bg-[#19152A] text-[#777087]"
          }`}
        >
          <Gift size={16} strokeWidth={1.85} />
          {canVote ? "Kirim Gift" : "Voting Ditutup"}
        </button>
      </div>
    </article>
  );
}

export default function Podium({
  candidates = [],
  totalArenaVotes = 0,
  canVote = true,
  onVote,
}) {
  if (!candidates || candidates.length === 0) return null;

  const first = candidates[0] || null;
  const second = candidates[1] || null;
  const third = candidates[2] || null;

  if (candidates.length === 1 && first) {
    return (
      <div className="mx-auto max-w-sm">
        <PodiumCard
          candidate={first}
          rank={1}
          totalArenaVotes={totalArenaVotes}
          canVote={canVote}
          onVote={onVote}
        />
      </div>
    );
  }

  if (candidates.length === 2 && first && second) {
    return (
      <div className="mx-auto grid max-w-3xl grid-cols-1 gap-4 md:grid-cols-2 md:items-end md:gap-6">
        <div className="md:order-2">
          <PodiumCard
            candidate={first}
            rank={1}
            totalArenaVotes={totalArenaVotes}
            canVote={canVote}
            onVote={onVote}
          />
        </div>
        <div className="md:order-1">
          <PodiumCard
            candidate={second}
            rank={2}
            totalArenaVotes={totalArenaVotes}
            canVote={canVote}
            onVote={onVote}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 md:items-end md:gap-6">
      {first && (
        <div className="col-span-2 md:order-2 md:col-span-1">
          <PodiumCard
            candidate={first}
            rank={1}
            totalArenaVotes={totalArenaVotes}
            canVote={canVote}
            onVote={onVote}
          />
        </div>
      )}

      {second && (
        <div className="col-span-1 md:order-1">
          <PodiumCard
            candidate={second}
            rank={2}
            totalArenaVotes={totalArenaVotes}
            canVote={canVote}
            onVote={onVote}
          />
        </div>
      )}

      {third && (
        <div className="col-span-1 md:order-3">
          <PodiumCard
            candidate={third}
            rank={3}
            totalArenaVotes={totalArenaVotes}
            canVote={canVote}
            onVote={onVote}
          />
        </div>
      )}
    </div>
  );
}
