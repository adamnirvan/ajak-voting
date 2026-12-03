"use client";

const STATUS_MAP = {
  LIVE: {
    label: "LIVE",
    className:
      "border-[#32C98B]/35 bg-[#32C98B]/15 text-[#32C98B]",
    dotClass: "bg-[#32C98B]",
  },
  UPCOMING: {
    label: "SEGERA",
    className:
      "border-[#E9B65C]/35 bg-[#E9B65C]/15 text-[#E9B65C]",
    dotClass: null,
  },
  ENDED: {
    label: "SELESAI",
    className:
      "border-[#777087]/40 bg-[#211B38] text-[#AAA3BB]",
    dotClass: null,
  },
  DRAFT: {
    label: "DRAFT",
    className:
      "border-[#A783FF]/35 bg-[#8052E8]/20 text-[#C4A9FF]",
    dotClass: null,
  },
};

export default function StatusBadge({ status, className = "" }) {
  const config = STATUS_MAP[status] || {
    label: status || "ARENA",
    className: "border-[#332A49] bg-[#211B38] text-[#AAA3BB]",
    dotClass: null,
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono text-[10px] font-bold tracking-[0.14em] ${config.className} ${className}`}
    >
      {config.dotClass && (
        <span
          className={`h-1.5 w-1.5 rounded-full ${config.dotClass}`}
          aria-hidden="true"
        />
      )}
      {config.label}
    </span>
  );
}
