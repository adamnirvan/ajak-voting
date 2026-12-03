"use client";

import {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Clock,
  Info,
  Loader2,
  RefreshCw,
  Trophy,
  Users,
  Vote,
  X,
} from "lucide-react";

import {
  getArenaById,
  getArenaResults,
} from "@/services/arena.service";
import { getGiftOrderById } from "@/services/vote.service";

import AppShell from "@/components/layout/AppShell";
import StatusBadge from "@/components/shared/StatusBadge";
import LoadingState from "@/components/shared/Loading";
import EmptyState from "@/components/shared/EmptyState";
import ErrorState from "@/components/shared/ErrorState";
import Podium from "@/components/voting/Podium";
import CandidateCard from "@/components/voting/CandidateCard";
import GiftModal from "@/components/voting/GiftModal";
import GiftAnimationOverlay from "@/components/voting/GiftAnimationOverlay";

const CONSUMED_ORDERS_KEY = "ajak_main_consumed_gift_orders";

function readConsumedOrders() {
  try {
    const raw = window.localStorage.getItem(CONSUMED_ORDERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function hasConsumedOrder(orderId) {
  if (!orderId) return false;
  return readConsumedOrders().includes(orderId);
}

function markOrderConsumed(orderId) {
  if (!orderId) return;
  try {
    const existing = readConsumedOrders();
    if (existing.includes(orderId)) return;
    const updated = [...existing.slice(-49), orderId];
    window.localStorage.setItem(CONSUMED_ORDERS_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage errors in restricted browsing modes
  }
}

function formatCountdownParts(targetIso, nowMs) {
  if (!targetIso || nowMs === null) return null;

  const targetMs = new Date(targetIso).getTime();
  if (Number.isNaN(targetMs)) return null;

  const diffMs = targetMs - nowMs;
  if (diffMs <= 0) return null;

  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    days: String(days).padStart(2, "0"),
    hours: String(hours).padStart(2, "0"),
    minutes: String(minutes).padStart(2, "0"),
    seconds: String(seconds).padStart(2, "0"),
  };
}

function ArenaDetailContent() {
  const { id } = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();

  const orderIdParam = searchParams.get("order_id");
  const paymentParam = searchParams.get("payment");

  const [arena, setArena] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [nowMs, setNowMs] = useState(null);

  const [paymentNotice, setPaymentNotice] = useState(null);
  const [celebratingOrder, setCelebratingOrder] = useState(null);
  const consumedOrdersRef = useRef(new Set());

  const fetchResults = useCallback(async () => {
    const resultData = await getArenaResults(id);
    setCandidates(Array.isArray(resultData) ? resultData : []);
  }, [id]);

  // Initial fetch
  useEffect(() => {
    let ignore = false;

    async function fetchData() {
      try {
        const [arenaData, resultData] = await Promise.all([
          getArenaById(id),
          getArenaResults(id),
        ]);

        if (!ignore) {
          setArena(arenaData);
          setCandidates(Array.isArray(resultData) ? resultData : []);
          setError("");
        }
      } catch (err) {
        if (ignore) return;

        if (err.message.toLowerCase().includes("unauthorized")) {
          router.replace("/");
          return;
        }

        setError(err.message || "Gagal mengambil data arena.");
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    if (id) fetchData();

    return () => {
      ignore = true;
    };
  }, [id, router]);

  // Auto refresh leaderboard every 10 seconds
  useEffect(() => {
    if (!id) return;

    const interval = setInterval(async () => {
      try {
        await fetchResults();
      } catch (err) {
        console.error("AUTO REFRESH RESULTS ERROR:", err);
      }
    }, 10000);

    return () => clearInterval(interval);
  }, [id, fetchResults]);

  // Countdown tick
  useEffect(() => {
    const initialTick = window.setTimeout(() => {
      setNowMs(Date.now());
    }, 0);

    const interval = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);

    return () => {
      window.clearTimeout(initialTick);
      window.clearInterval(interval);
    };
  }, []);

  // PHASE 1 — Payment confirmation verification before triggering animation
  useEffect(() => {
    if (!id || !orderIdParam) return;

    if (paymentParam === "cancelled") {
      const timer = window.setTimeout(() => {
        setPaymentNotice({
          type: "info",
          message:
            "Pembayaran dibatalkan. Tidak ada vote yang ditambahkan.",
        });
        router.replace(`/arena/${id}`, { scroll: false });
      }, 0);
      return () => window.clearTimeout(timer);
    }

    if (
      consumedOrdersRef.current.has(orderIdParam) ||
      hasConsumedOrder(orderIdParam)
    ) {
      const cleanTimer = window.setTimeout(() => {
        router.replace(`/arena/${id}`, { scroll: false });
      }, 0);
      return () => window.clearTimeout(cleanTimer);
    }

    let ignore = false;
    let pollTimeout = null;
    let attempts = 0;
    const maxAttempts = 10;

    async function verifyPaidOrder() {
      if (ignore) return;
      attempts += 1;

      try {
        if (attempts === 1) {
          setPaymentNotice({
            type: "verifying",
            message: "Memverifikasi konfirmasi pembayaran...",
          });
        }

        const order = await getGiftOrderById(orderIdParam);
        if (ignore) return;

        if (order.status === "PAID") {
          if (
            consumedOrdersRef.current.has(orderIdParam) ||
            hasConsumedOrder(orderIdParam)
          ) {
            router.replace(`/arena/${id}`, { scroll: false });
            return;
          }

          consumedOrdersRef.current.add(orderIdParam);
          markOrderConsumed(orderIdParam);
          setPaymentNotice(null);

          try {
            await fetchResults();
          } catch (refreshErr) {
            console.error("POST-PAYMENT REFRESH ERROR:", refreshErr);
          }

          if (!ignore) {
            setCelebratingOrder(order);
            router.replace(`/arena/${id}`, { scroll: false });
          }
          return;
        }

        if (order.status === "FAILED" || order.status === "EXPIRED") {
          setPaymentNotice({
            type: "info",
            message:
              order.status === "EXPIRED"
                ? "Sesi pembayaran telah kedaluwarsa. Vote tidak ditambahkan."
                : "Pembayaran tidak berhasil. Vote tidak ditambahkan.",
          });
          router.replace(`/arena/${id}`, { scroll: false });
          return;
        }

        if (attempts < maxAttempts) {
          pollTimeout = window.setTimeout(verifyPaidOrder, 2000);
        } else {
          setPaymentNotice({
            type: "info",
            message:
              "Pembayaran sedang dalam proses verifikasi. Perolehan suara akan otomatis diperbarui setelah dikonfirmasi.",
          });
        }
      } catch (err) {
        if (ignore) return;
        console.error("ORDER VERIFICATION ERROR:", err);
        setPaymentNotice({
          type: "info",
          message: "Tidak dapat memverifikasi status transaksi saat ini.",
        });
      }
    }

    verifyPaidOrder();

    return () => {
      ignore = true;
      if (pollTimeout) window.clearTimeout(pollTimeout);
    };
  }, [id, orderIdParam, paymentParam, fetchResults, router]);

  async function handleRefresh() {
    setRefreshing(true);
    try {
      await fetchResults();
    } catch (err) {
      console.error("REFRESH RESULTS ERROR:", err);
    } finally {
      setRefreshing(false);
    }
  }

  function handleRetry() {
    setLoading(true);
    setError("");
    router.refresh();
    window.location.reload();
  }

  const totalArenaVotes = useMemo(
    () =>
      candidates.reduce(
        (sum, candidate) => sum + (candidate.totalVotes ?? 0),
        0
      ),
    [candidates]
  );

  const topThree = useMemo(() => candidates.slice(0, 3), [candidates]);
  const remainingCandidates = useMemo(() => candidates.slice(3), [candidates]);

  const countdownTarget =
    arena?.status === "UPCOMING" ? arena?.startAt : arena?.endAt;
  const countdown = formatCountdownParts(countdownTarget, nowMs);

  const canVote = arena?.status === "LIVE";

  return (
    <AppShell>
      {loading ? (
        <LoadingState label="MEMUAT ARENA..." />
      ) : error ? (
        <ErrorState message={error} onRetry={handleRetry} />
      ) : !arena ? null : (
        <main className="px-4 py-8 sm:px-6 md:px-10 md:py-10">
          <div className="mx-auto max-w-6xl">
            {/* Top Action Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => router.push("/arena")}
                className="inline-flex items-center gap-2 rounded-xl border border-[#332A49] bg-[#19152A] px-3.5 py-2 text-xs font-medium text-[#AAA3BC] transition-colors hover:border-[#A783FF]/50 hover:text-[#F7F4FC] sm:text-sm"
              >
                <ArrowLeft size={16} />
                Kembali ke Daftar Arena
              </button>

              <button
                type="button"
                onClick={handleRefresh}
                disabled={refreshing}
                className="inline-flex items-center gap-2 rounded-xl border border-[#332A49] bg-[#19152A] px-3.5 py-2 text-xs font-medium text-[#F7F4FC] transition-colors hover:border-[#8052E8] hover:bg-[#211B38] disabled:opacity-50 sm:text-sm"
              >
                <RefreshCw
                  size={14}
                  className={
                    refreshing
                      ? "animate-spin text-[#A783FF]"
                      : "text-[#A783FF]"
                  }
                />
                Refresh vote
              </button>
            </div>

            {/* Payment Verification Notice */}
            {paymentNotice && (
              <div className="mt-5 flex items-center justify-between gap-3 rounded-xl border border-[#8052E8]/45 bg-[#211B38] px-4 py-3 text-xs text-[#F7F4FC] sm:text-sm">
                <div className="flex items-center gap-2.5">
                  {paymentNotice.type === "verifying" ? (
                    <Loader2
                      size={16}
                      className="shrink-0 animate-spin text-[#A783FF]"
                    />
                  ) : (
                    <Info size={16} className="shrink-0 text-[#65B8E8]" />
                  )}
                  <span>{paymentNotice.message}</span>
                </div>

                {paymentNotice.type !== "verifying" && (
                  <button
                    type="button"
                    onClick={() => setPaymentNotice(null)}
                    aria-label="Tutup notifikasi"
                    className="rounded-lg p-1 text-[#AAA3BB] hover:text-[#F7F4FC]"
                  >
                    <X size={15} />
                  </button>
                )}
              </div>
            )}

            {/* 1. Arena Header */}
            <header className="mt-8 border-b border-[#332A49] pb-8">
              <div className="flex flex-wrap items-center gap-3">
                <StatusBadge status={arena.status} />

                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.18em] text-[#A783FF]">
                  <Trophy size={13} />
                  AJAK MAIN · ARENA KOMPETISI
                </span>
              </div>

              <h1 className="mt-4 font-display text-3xl font-bold tracking-[-0.025em] text-[#F7F4FC] sm:text-4xl lg:text-5xl">
                {arena.name}
              </h1>

              <p className="mt-3 max-w-2xl font-sans text-sm leading-6 text-[#AAA3BB] sm:text-base">
                {arena.description ||
                  "Pilih kandidat unggulanmu dan kirim gift untuk menambah perolehan suara secara langsung."}
              </p>

              {/* 2. Arena Statistics & Voting Countdown */}
              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="flex items-center justify-between rounded-xl border border-[#332A49] bg-[#19152A] px-4 py-3.5">
                  <span className="inline-flex items-center gap-2 text-xs text-[#AAA3BB]">
                    <Users size={15} className="text-[#A783FF]" />
                    Kandidat
                  </span>
                  <strong className="font-mono text-lg font-bold text-[#F7F4FC]">
                    {candidates.length}
                  </strong>
                </div>

                <div className="flex items-center justify-between rounded-xl border border-[#332A49] bg-[#19152A] px-4 py-3.5">
                  <span className="inline-flex items-center gap-2 text-xs text-[#AAA3BB]">
                    <Vote size={15} className="text-[#A783FF]" />
                    Total Suara
                  </span>
                  <strong className="font-mono text-lg font-bold text-[#F7F4FC]">
                    {totalArenaVotes.toLocaleString("id-ID")}
                  </strong>
                </div>

                <div className="flex items-center justify-between rounded-xl border border-[#332A49] bg-[#19152A] px-4 py-3.5">
                  <span className="inline-flex items-center gap-2 text-xs text-[#AAA3BB]">
                    <Clock size={15} className="text-[#A783FF]" />
                    {arena.status === "UPCOMING" ? "Mulai Dalam" : "Sisa Waktu"}
                  </span>

                  {countdown ? (
                    <div className="flex items-center gap-1 font-mono text-sm font-bold text-[#F7F4FC]">
                      <span>{countdown.days}h</span>
                      <span className="text-[#777087]">:</span>
                      <span>{countdown.hours}j</span>
                      <span className="text-[#777087]">:</span>
                      <span>{countdown.minutes}m</span>
                      <span className="text-[#777087]">:</span>
                      <span className="text-[#C4A9FF]">
                        {countdown.seconds}d
                      </span>
                    </div>
                  ) : (
                    <span className="font-mono text-xs font-semibold text-[#AAA3BB]">
                      {arena.status === "ENDED"
                        ? "Voting Selesai"
                        : arena.endAt
                          ? new Date(arena.endAt).toLocaleDateString("id-ID", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })
                          : "Berlangsung"}
                    </span>
                  )}
                </div>
              </div>
            </header>

            {candidates.length === 0 ? (
              <EmptyState
                icon={Trophy}
                title="Belum ada kandidat"
                description="Kandidat di arena ini akan tampil setelah didaftarkan."
              />
            ) : (
              <>
                {/* 3. Top 3 Candidate Podium */}
                <section className="mt-10" aria-labelledby="podium-heading">
                  <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
                    <div>
                      <p className="font-mono text-[11px] tracking-[0.18em] text-[#A783FF]">
                        KLASEMEN UTAMA
                      </p>
                      <h2
                        id="podium-heading"
                        className="mt-1 font-display text-2xl font-bold tracking-tight text-[#F7F4FC]"
                      >
                        Podium Top 3
                      </h2>
                    </div>

                    <p className="text-xs text-[#AAA3BB]">
                      Peringkat dihitung berdasarkan total suara terkonfirmasi.
                    </p>
                  </div>

                  <Podium
                    candidates={topThree}
                    totalArenaVotes={totalArenaVotes}
                    canVote={canVote}
                    onVote={setSelectedCandidate}
                  />
                </section>

                {/* 4. Remaining Candidate Ranking Cards */}
                {remainingCandidates.length > 0 && (
                  <section
                    className="mt-14 border-t border-[#332A49] pt-10"
                    aria-labelledby="remaining-candidates-heading"
                  >
                    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
                      <div>
                        <p className="font-mono text-[11px] tracking-[0.18em] text-[#A783FF]">
                          PESERTA LAINNYA
                        </p>
                        <h2
                          id="remaining-candidates-heading"
                          className="mt-1 font-display text-2xl font-bold tracking-tight text-[#F7F4FC]"
                        >
                          Daftar Kandidat
                        </h2>
                      </div>

                      <p className="text-xs text-[#AAA3BB]">
                        Pilih kandidat dan kirim gift untuk memberikan dukungan.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                      {remainingCandidates.map((candidate, index) => (
                        <CandidateCard
                          key={candidate.id}
                          candidate={candidate}
                          rank={index + 4}
                          canVote={canVote}
                          onVote={setSelectedCandidate}
                        />
                      ))}
                    </div>
                  </section>
                )}
              </>
            )}
          </div>
        </main>
      )}

      {/* 5. Gift Selection Modal */}
      {selectedCandidate && (
        <GiftModal
          candidate={selectedCandidate}
          onClose={() => setSelectedCandidate(null)}
        />
      )}

      {/* 6. 7-Phase Gift Animation & Sound/Voice Overlay */}
      {celebratingOrder && (
        <GiftAnimationOverlay
          order={celebratingOrder}
          onComplete={() => setCelebratingOrder(null)}
        />
      )}
    </AppShell>
  );
}

export default function ArenaDetailPage() {
  return (
    <Suspense
      fallback={<LoadingState fullScreen label="MEMUAT HALAMAN..." />}
    >
      <ArenaDetailContent />
    </Suspense>
  );
}
