"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Users, ArrowUpRight, CalendarDays, Trophy } from "lucide-react";
import StatusBadge from "@/components/shared/StatusBadge";

function CardPosterFallback({ name }) {
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center bg-gradient-to-b from-[#211B38] via-[#19152A] to-[#121020] p-8">
      <div className="pointer-events-none absolute inset-4 rounded-xl border border-[#332A49]/70" />
      <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-[#332A49] bg-[#19152A] text-[#A783FF]">
        <Trophy size={24} strokeWidth={1.6} />
      </div>
      <span className="mt-4 max-w-[200px] truncate font-mono text-[11px] tracking-[0.12em] text-[#777087]">
        {name}
      </span>
    </div>
  );
}

function CardBody({ arena, active, formattedDate, imageError, onImageError }) {
  const candidateCount = arena._count?.candidates ?? 0;

  return (
    <>
      <div className="absolute inset-0 bg-[#19152A]">
        {arena.bannerUrl && !imageError ? (
          <Image
            src={arena.bannerUrl}
            alt={arena.name}
            fill
            loading={active ? "eager" : "lazy"}
            sizes="(max-width: 640px) 84vw, (max-width: 1024px) 370px, 410px"
            onError={onImageError}
            className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
          />
        ) : (
          <CardPosterFallback name={arena.name} />
        )}
      </div>

      {/* Scrims for typography contrast */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#0D0A19]/80 via-[#0D0A19]/30 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[62%] bg-gradient-to-t from-[#0D0A19] via-[#0D0A19]/92 via-45% to-transparent" />

      {/* Top Bar */}
      <div className="relative z-10 flex items-start justify-between p-5">
        <StatusBadge status={arena.status} />

        <span
          className={`flex h-9 w-9 items-center justify-center rounded-[10px] border transition-colors duration-200 ${
            active
              ? "border-[#332A49] bg-[#19152A]/90 text-[#F7F4FC] group-hover:border-[#8052E8] group-hover:bg-[#8052E8]"
              : "border-[#332A49]/80 bg-[#19152A]/75 text-[#AAA3BB]"
          }`}
          aria-hidden="true"
        >
          <ArrowUpRight size={16} strokeWidth={1.75} />
        </span>
      </div>

      {/* Bottom Details */}
      <div className="relative z-10 mt-auto p-6">
        <p className="mb-2 font-mono text-[10px] tracking-[0.18em] text-[#C4A9FF]">
          AJAK MAIN · ARENA
        </p>

        <h2 className="line-clamp-2 font-display text-2xl font-bold leading-[1.15] tracking-[-0.02em] text-[#F7F4FC] md:text-[27px]">
          {arena.name}
        </h2>

        <p className="mt-2.5 line-clamp-2 min-h-[40px] font-sans text-sm leading-5 text-[#AAA3BB]">
          {arena.description || "Pilih kompetisi dan dukung kandidat favoritmu."}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[#332A49] pt-3.5 text-xs">
          <span className="inline-flex items-center gap-1.5">
            <Users size={14} strokeWidth={1.75} className="text-[#A783FF]" />
            <span className="font-mono text-[#F7F4FC]">{candidateCount}</span>
            <span className="text-[#AAA3BB]">Kandidat</span>
          </span>

          {formattedDate && (
            <span className="inline-flex items-center gap-1.5 text-[#AAA3BB]">
              <CalendarDays
                size={14}
                strokeWidth={1.75}
                className="text-[#777087]"
              />
              <span className="font-mono">{formattedDate}</span>
            </span>
          )}
        </div>

        <div className="mt-4 flex items-center justify-between gap-3">
          <span className="font-mono text-[10px] tracking-[0.16em] text-[#777087]">
            {active ? "MASUK ARENA" : "PILIH ARENA"}
          </span>

          <span
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold transition-all duration-200 ${
              active
                ? "bg-[#8052E8] text-[#F7F4FC] shadow-[0_0_20px_-4px_rgba(128,82,232,0.55)] group-hover:bg-[#9368F0]"
                : "border border-[#332A49] bg-[#211B38] text-[#AAA3BB]"
            }`}
          >
            Lihat Arena
            <ArrowUpRight size={14} strokeWidth={2} />
          </span>
        </div>
      </div>
    </>
  );
}

export default function ArenaCard({ arena, active = false, onSelect }) {
  const [imageError, setImageError] = useState(false);

  const formattedDate = arena.startAt
    ? new Date(arena.startAt).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : null;

  const containerClass = `relative h-full w-full overflow-hidden rounded-2xl border bg-[#19152A] select-none transition-[border-color,box-shadow] duration-500 ${
    active
      ? "border-[#8052E8]/60 shadow-[0_28px_64px_-16px_rgba(0,0,0,0.88)]"
      : "border-[#332A49] shadow-[0_18px_40px_-16px_rgba(0,0,0,0.65)]"
  }`;

  const body = (
    <CardBody
      arena={arena}
      active={active}
      formattedDate={formattedDate}
      imageError={imageError}
      onImageError={() => setImageError(true)}
    />
  );

  if (!active) {
    return (
      <article className={containerClass}>
        <button
          type="button"
          onClick={onSelect}
          aria-label={`Fokus ke arena ${arena.name}`}
          className="group relative flex h-full w-full cursor-pointer flex-col text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#8052E8]"
        >
          {body}
        </button>
      </article>
    );
  }

  return (
    <article className={containerClass}>
      <Link
        href={`/arena/${arena.id}`}
        draggable={false}
        aria-label={`Lihat arena ${arena.name}`}
        className="group relative flex h-full w-full flex-col focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#8052E8]"
      >
        {body}
      </Link>
    </article>
  );
}
