"use client";

import { useState } from "react";
import Image from "next/image";
import {
  ArrowRight,
  Eye,
  EyeOff,
  Gamepad2,
  Loader2,
  ShieldCheck,
  Trophy,
  Users,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

const SHOWCASE_GIFTS = [
  { name: "Rose", src: "/images/gifts/rose.png", votes: "+1" },
  { name: "T-Rex", src: "/images/gifts/trex.png", votes: "+5" },
  { name: "Diamond", src: "/images/gifts/diamond.png", votes: "+10" },
  { name: "Lion", src: "/images/gifts/lion.png", votes: "+20" },
];

export default function AuthPage() {
  const [mode, setMode] = useState("login");
  const [showPassword, setShowPassword] = useState(false);
  const [notice, setNotice] = useState(null);

  const router = useRouter();
  const supabase = createClient();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [loading, setLoading] = useState(false);

  const isLogin = mode === "login";

  async function handleSubmit(e) {
    e.preventDefault();

    setLoading(true);
    setNotice(null);

    try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) throw error;

        router.replace("/arena");
        router.refresh();
      } else {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: fullName,
            },
          },
        });

        if (error) throw error;

        if (data.session) {
          router.replace("/arena");
          router.refresh();
        } else {
          setNotice({
            type: "success",
            text: "Registrasi berhasil. Silakan cek email untuk verifikasi akun.",
          });
        }
      }
    } catch (error) {
      setNotice({
        type: "error",
        text: error.message || "Terjadi kesalahan. Silakan coba lagi.",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen bg-[#0D0A19] text-[#F7F4FC]">
      {/* Left showcase panel */}
      <section className="relative hidden w-1/2 flex-col justify-between border-r border-[#332A49] bg-[#121020] p-12 lg:flex">
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-[radial-gradient(ellipse_at_top,rgba(128,82,232,0.18),transparent_70%)]"
          aria-hidden="true"
        />

        <div className="relative z-10 flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#8052E8]/45 bg-[#211B38] text-[#C4A9FF] shadow-[0_0_24px_-6px_rgba(128,82,232,0.55)]">
            <Gamepad2 size={20} />
          </span>
          <span className="font-display text-xl font-bold tracking-tight">
            AJAK<span className="text-[#A783FF]">MAIN</span>
          </span>
        </div>

        <div className="relative z-10 max-w-lg">
          <div className="inline-flex items-center gap-2 rounded-md border border-[#8052E8]/35 bg-[#8052E8]/15 px-3 py-1 font-mono text-[11px] tracking-[0.16em] text-[#C4A9FF]">
            <Trophy size={13} />
            SOCIAL COMPETITION ARENA
          </div>

          <h1 className="mt-5 font-display text-5xl font-bold leading-[1.1] tracking-[-0.025em] text-[#F7F4FC]">
            Dukung jagoanmu,{" "}
            <span className="text-[#A783FF]">menangkan arena.</span>
          </h1>

          <p className="mt-5 max-w-md font-sans text-base leading-7 text-[#AAA3BB]">
            Masuk ke arena kompetisi interaktif, kirim gift dukungan secara
            langsung, dan dorong kandidat favoritmu ke puncak podium.
          </p>

          {/* Gift Showcase Preview */}
          <div className="mt-9 grid grid-cols-4 gap-3">
            {SHOWCASE_GIFTS.map((gift) => (
              <div
                key={gift.name}
                className="flex flex-col items-center rounded-2xl border border-[#332A49] bg-[#19152A] p-3 text-center"
              >
                <div className="relative h-12 w-12">
                  <Image
                    src={gift.src}
                    alt={gift.name}
                    fill
                    sizes="48px"
                    className="object-contain"
                  />
                </div>
                <span className="mt-2 font-display text-xs font-semibold text-[#F7F4FC]">
                  {gift.name}
                </span>
                <span className="font-mono text-[10px] text-[#A783FF]">
                  {gift.votes} Vote
                </span>
              </div>
            ))}
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3">
            <div className="flex items-center gap-3 rounded-2xl border border-[#332A49] bg-[#19152A] p-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#211B38] text-[#32C98B]">
                <ShieldCheck size={18} />
              </div>
              <div>
                <p className="font-display text-sm font-bold text-[#F7F4FC]">
                  Terverifikasi
                </p>
                <p className="text-xs text-[#AAA3BB]">
                  Vote dihitung otomatis
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-2xl border border-[#332A49] bg-[#19152A] p-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#211B38] text-[#A783FF]">
                <Users size={18} />
              </div>
              <div>
                <p className="font-display text-sm font-bold text-[#F7F4FC]">
                  Live Podium
                </p>
                <p className="text-xs text-[#AAA3BB]">
                  Klasemen real-time
                </p>
              </div>
            </div>
          </div>
        </div>

        <p className="relative z-10 font-mono text-[11px] text-[#777087]">
          © 2026 AJAK MAIN · INTERACTIVE VOTING PLATFORM
        </p>
      </section>

      {/* Right auth form panel */}
      <section className="flex min-h-screen w-full items-center justify-center px-5 py-10 sm:px-8 lg:w-1/2">
        <div className="w-full max-w-md">
          {/* Mobile brand header */}
          <div className="mb-8 flex items-center justify-center gap-2.5 lg:hidden">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#8052E8]/45 bg-[#211B38] text-[#C4A9FF]">
              <Gamepad2 size={20} />
            </span>
            <span className="font-display text-xl font-bold tracking-tight">
              AJAK<span className="text-[#A783FF]">MAIN</span>
            </span>
          </div>

          <div className="rounded-2xl border border-[#332A49] bg-[#19152A] p-6 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.85)] sm:p-8">
            <div>
              <p className="font-mono text-[11px] tracking-[0.18em] text-[#A783FF]">
                PORTAL PESERTA & SUPPORTER
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#F7F4FC] sm:text-3xl">
                {isLogin ? "Masuk ke Akun" : "Buat Akun Baru"}
              </h2>
              <p className="mt-1.5 font-sans text-sm text-[#AAA3BB]">
                {isLogin
                  ? "Lanjutkan dukunganmu di arena kompetisi aktif."
                  : "Daftar sekarang untuk mulai mengirim dukungan."}
              </p>
            </div>

            {/* Mode switch */}
            <div className="mt-6 grid grid-cols-2 gap-1 rounded-xl border border-[#332A49] bg-[#121020] p-1">
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setNotice(null);
                }}
                className={`rounded-lg py-2.5 text-sm font-semibold transition-colors ${
                  isLogin
                    ? "bg-[#8052E8] text-[#F7F4FC] shadow-[0_0_20px_-4px_rgba(128,82,232,0.5)]"
                    : "text-[#AAA3BB] hover:text-[#F7F4FC]"
                }`}
              >
                Masuk
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("register");
                  setNotice(null);
                }}
                className={`rounded-lg py-2.5 text-sm font-semibold transition-colors ${
                  !isLogin
                    ? "bg-[#8052E8] text-[#F7F4FC] shadow-[0_0_20px_-4px_rgba(128,82,232,0.5)]"
                    : "text-[#AAA3BB] hover:text-[#F7F4FC]"
                }`}
              >
                Daftar
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              {!isLogin && (
                <div>
                  <label
                    htmlFor="auth-fullname"
                    className="mb-1.5 block font-sans text-xs font-medium text-[#AAA3BB]"
                  >
                    Nama lengkap
                  </label>
                  <input
                    id="auth-fullname"
                    required
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Masukkan nama lengkap"
                    className="w-full rounded-xl border border-[#332A49] bg-[#121020] px-4 py-3 text-sm text-[#F7F4FC] placeholder:text-[#777087] transition-colors focus:border-[#8052E8] focus:outline-none"
                  />
                </div>
              )}

              <div>
                <label
                  htmlFor="auth-email"
                  className="mb-1.5 block font-sans text-xs font-medium text-[#AAA3BB]"
                >
                  Email
                </label>
                <input
                  id="auth-email"
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@email.com"
                  className="w-full rounded-xl border border-[#332A49] bg-[#121020] px-4 py-3 text-sm text-[#F7F4FC] placeholder:text-[#777087] transition-colors focus:border-[#8052E8] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="auth-password"
                  className="mb-1.5 block font-sans text-xs font-medium text-[#AAA3BB]"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="auth-password"
                    required
                    minLength={6}
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimal 6 karakter"
                    className="w-full rounded-xl border border-[#332A49] bg-[#121020] py-3 pl-4 pr-11 text-sm text-[#F7F4FC] placeholder:text-[#777087] transition-colors focus:border-[#8052E8] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#777087] transition-colors hover:text-[#F7F4FC]"
                    aria-label={
                      showPassword
                        ? "Sembunyikan password"
                        : "Tampilkan password"
                    }
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {notice && (
                <div
                  role="alert"
                  className={`rounded-xl border px-4 py-3 text-xs leading-5 sm:text-sm ${
                    notice.type === "success"
                      ? "border-[#32C98B]/35 bg-[#32C98B]/10 text-[#32C98B]"
                      : "border-[#E66B79]/35 bg-[#E66B79]/10 text-[#E66B79]"
                  }`}
                >
                  {notice.text}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-[#8052E8] py-3.5 text-sm font-semibold text-[#F7F4FC] shadow-[0_0_24px_-4px_rgba(128,82,232,0.55)] transition-colors hover:bg-[#9368F0] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 size={17} className="animate-spin" />
                    Memproses...
                  </>
                ) : (
                  <>
                    {isLogin ? "Masuk ke Arena" : "Buat Akun"}
                    <ArrowRight size={17} />
                  </>
                )}
              </button>
            </form>
          </div>

          <p className="mt-6 text-center text-xs leading-6 text-[#777087]">
            Dengan melanjutkan, kamu menyetujui syarat dan ketentuan serta
            kebijakan privasi AJAK MAIN.
          </p>
        </div>
      </section>
    </main>
  );
}
