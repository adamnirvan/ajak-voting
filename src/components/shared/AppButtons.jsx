"use client";

export function PrimaryButton({
  children,
  className = "",
  glow = false,
  type = "button",
  ...props
}) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 rounded-xl bg-[#8052E8] px-5 py-3 text-sm font-semibold text-[#F7F4FC] transition-all duration-200 hover:bg-[#9368F0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A783FF] disabled:cursor-not-allowed disabled:opacity-45 ${
        glow ? "shadow-[0_0_24px_-4px_rgba(128,82,232,0.65)]" : ""
      } ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function SecondaryButton({
  children,
  className = "",
  type = "button",
  ...props
}) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 rounded-xl border border-[#332A49] bg-[#19152A] px-4 py-2.5 text-sm font-medium text-[#F7F4FC] transition-colors duration-200 hover:border-[#A783FF]/50 hover:bg-[#211B38] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A783FF] disabled:cursor-not-allowed disabled:opacity-45 ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
