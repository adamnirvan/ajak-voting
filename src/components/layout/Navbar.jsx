"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Gamepad2, LogOut, Trophy, Volume2, VolumeX } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import SoundControl, {
  useAudioPreferences,
} from "@/components/shared/SoundControl";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);
  const { soundEnabled, toggleSound } = useAudioPreferences();

  const isArenaActive = pathname?.startsWith("/arena");

  async function handleSignOut() {
    if (signingOut) return;
    setSigningOut(true);

    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      router.replace("/");
      router.refresh();
    } catch {
      setSigningOut(false);
    }
  }

  return (
    <>
      {/* Desktop & Top Mobile Navigation Bar */}
      <header className="sticky top-0 z-40 border-b border-[#332A49] bg-[#0D0A19]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 md:px-10">
          <div className="flex items-center gap-6">
            <Link
              href="/arena"
              className="group inline-flex items-center gap-2.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8052E8]"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#8052E8]/40 bg-[#211B38] text-[#C4A9FF] transition-colors group-hover:border-[#A783FF] group-hover:bg-[#8052E8] group-hover:text-[#F7F4FC]">
                <Gamepad2 size={18} strokeWidth={2} />
              </span>
              <span className="font-display text-base font-bold tracking-tight text-[#F7F4FC] sm:text-lg">
                AJAK<span className="text-[#A783FF]">MAIN</span>
              </span>
            </Link>

            <nav
              aria-label="Navigasi utama"
              className="hidden items-center gap-1 md:flex"
            >
              <Link
                href="/arena"
                className={`inline-flex items-center gap-2 rounded-[10px] px-3.5 py-2 text-sm font-medium transition-colors ${
                  isArenaActive
                    ? "bg-[#211B38] text-[#F7F4FC] shadow-[0_0_20px_-6px_rgba(128,82,232,0.5)]"
                    : "text-[#AAA3BB] hover:bg-[#19152A] hover:text-[#F7F4FC]"
                }`}
              >
                <Trophy
                  size={15}
                  className={isArenaActive ? "text-[#A783FF]" : "text-[#777087]"}
                />
                Arena
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <SoundControl compact={false} />

            <button
              type="button"
              onClick={handleSignOut}
              disabled={signingOut}
              className="hidden items-center gap-1.5 rounded-[10px] border border-[#332A49] bg-[#19152A] px-3 py-2 text-xs font-medium text-[#AAA3BB] transition-colors hover:border-[#E66B79]/40 hover:text-[#F7F4FC] disabled:opacity-50 md:inline-flex"
            >
              <LogOut size={14} />
              <span>{signingOut ? "Keluar..." : "Keluar"}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Thumb-Friendly Bottom Navigation */}
      <nav
        aria-label="Navigasi mobile"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-[#332A49] bg-[#121020]/95 px-4 py-2 backdrop-blur-md md:hidden"
      >
        <div className="mx-auto grid max-w-md grid-cols-3 gap-2">
          <Link
            href="/arena"
            className={`flex flex-col items-center justify-center gap-1 rounded-xl py-1.5 text-[11px] font-medium transition-colors ${
              isArenaActive
                ? "bg-[#211B38] text-[#C4A9FF]"
                : "text-[#AAA3BB]"
            }`}
          >
            <Trophy size={17} />
            <span>Arena</span>
          </Link>

          <button
            type="button"
            onClick={toggleSound}
            className={`flex flex-col items-center justify-center gap-1 rounded-xl py-1.5 text-[11px] font-medium transition-colors ${
              soundEnabled ? "text-[#C4A9FF]" : "text-[#777087]"
            }`}
          >
            {soundEnabled ? <Volume2 size={17} /> : <VolumeX size={17} />}
            <span>{soundEnabled ? "Suara Aktif" : "Suara Mati"}</span>
          </button>

          <button
            type="button"
            onClick={handleSignOut}
            disabled={signingOut}
            className="flex flex-col items-center justify-center gap-1 rounded-xl py-1.5 text-[11px] font-medium text-[#AAA3BB] transition-colors hover:text-[#E66B79] disabled:opacity-50"
          >
            <LogOut size={17} />
            <span>{signingOut ? "Keluar..." : "Keluar"}</span>
          </button>
        </div>
      </nav>
    </>
  );
}
