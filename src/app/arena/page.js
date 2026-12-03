"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { useRouter } from "next/navigation";
import { getArenas } from "@/services/arena.service";
import AppShell from "@/components/layout/AppShell";
import ArenaCard from "@/components/arena/ArenaCard";
import LoadingState from "@/components/shared/Loading";
import EmptyState from "@/components/shared/EmptyState";
import ErrorState from "@/components/shared/ErrorState";
import { Trophy, ChevronLeft, ChevronRight } from "lucide-react";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(callback) {
  const mediaQuery = window.matchMedia(REDUCED_MOTION_QUERY);
  mediaQuery.addEventListener("change", callback);
  return () => mediaQuery.removeEventListener("change", callback);
}

function getReducedMotionSnapshot() {
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

function getReducedMotionServerSnapshot() {
  return false;
}

function usePrefersReducedMotion() {
  return useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot
  );
}

export default function ArenaPage() {
  const router = useRouter();
  const prefersReducedMotion = usePrefersReducedMotion();

  const [arenas, setArenas] = useState([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const pointerStateRef = useRef({
    active: false,
    pointerId: null,
    startX: 0,
    startY: 0,
    lockedAxis: null,
    didDrag: false,
  });

  useEffect(() => {
    let ignore = false;

    async function fetchArenas() {
      try {
        const data = await getArenas();

        if (!ignore) {
          setArenas(Array.isArray(data) ? data : []);
          setActiveIndex(0);
          setError("");
        }
      } catch (err) {
        if (ignore) return;

        if (err.message.toLowerCase().includes("unauthorized")) {
          router.replace("/");
          return;
        }

        setError(err.message || "Gagal mengambil daftar arena.");
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    fetchArenas();

    return () => {
      ignore = true;
    };
  }, [router, reloadKey]);

  const safeActiveIndex =
    arenas.length > 0 ? Math.min(activeIndex, arenas.length - 1) : 0;

  const goToPrevious = useCallback(() => {
    if (arenas.length < 2) return;
    setActiveIndex((current) =>
      current <= 0 ? arenas.length - 1 : current - 1
    );
  }, [arenas.length]);

  const goToNext = useCallback(() => {
    if (arenas.length < 2) return;
    setActiveIndex((current) =>
      current >= arenas.length - 1 ? 0 : current + 1
    );
  }, [arenas.length]);

  useEffect(() => {
    if (arenas.length < 2) return;

    function handleKeyDown(event) {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const tag = event.target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

      if (event.key === "ArrowLeft") {
        event.preventDefault();
        goToPrevious();
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        goToNext();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [arenas.length, goToPrevious, goToNext]);

  function handleRetry() {
    setLoading(true);
    setError("");
    setReloadKey((previous) => previous + 1);
  }

  function handlePointerDown(event) {
    if (arenas.length < 2) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;

    pointerStateRef.current = {
      active: true,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      lockedAxis: null,
      didDrag: false,
    };
  }

  function handlePointerMove(event) {
    const state = pointerStateRef.current;
    if (!state.active || state.pointerId !== event.pointerId) return;

    const dx = event.clientX - state.startX;
    const dy = event.clientY - state.startY;

    if (!state.lockedAxis) {
      if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 8) {
        state.lockedAxis = "y";
        state.active = false;
        return;
      }
      if (Math.abs(dx) > 8) {
        state.lockedAxis = "x";
        state.didDrag = true;
        setIsDragging(true);
      }
    }

    if (state.lockedAxis === "x") {
      const clamped = Math.max(-140, Math.min(140, dx));
      setDragOffset(prefersReducedMotion ? 0 : clamped);
    }
  }

  const finishPointerDrag = useCallback(
    (event) => {
      const state = pointerStateRef.current;
      if (!state.active || state.pointerId !== event.pointerId) return;

      const dx = event.clientX - state.startX;

      if (state.lockedAxis === "x" && Math.abs(dx) > 48) {
        if (dx < 0) {
          goToNext();
        } else {
          goToPrevious();
        }
      }

      state.active = false;
      state.pointerId = null;
      state.lockedAxis = null;
      setIsDragging(false);
      setDragOffset(0);

      if (state.didDrag) {
        window.setTimeout(() => {
          pointerStateRef.current.didDrag = false;
        }, 0);
      }
    },
    [goToNext, goToPrevious]
  );

  useEffect(() => {
    if (!isDragging) return;

    window.addEventListener("pointerup", finishPointerDrag);
    window.addEventListener("pointercancel", finishPointerDrag);
    return () => {
      window.removeEventListener("pointerup", finishPointerDrag);
      window.removeEventListener("pointercancel", finishPointerDrag);
    };
  }, [isDragging, finishPointerDrag]);

  function handleClickCapture(event) {
    if (pointerStateRef.current.didDrag) {
      event.preventDefault();
      event.stopPropagation();
      pointerStateRef.current.didDrag = false;
    }
  }

  const activeArena = arenas[safeActiveIndex];

  return (
    <AppShell>
      <main className="relative overflow-x-hidden px-4 py-8 sm:px-8 md:px-10 md:py-10">
        <div className="mx-auto flex w-full max-w-7xl flex-col">
          <header className="mx-auto max-w-xl text-center">
            <div className="inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.2em] text-[#A783FF]">
              <Trophy size={13} strokeWidth={1.75} />
              <span>AJAK MAIN / ARENA</span>
            </div>

            <h1 className="mt-2.5 font-display text-3xl font-bold tracking-[-0.025em] text-[#F7F4FC] sm:text-4xl md:text-5xl">
              Temukan <span className="text-[#C4A9FF]">Arenamu.</span>
            </h1>

            <p className="mx-auto mt-3 max-w-md font-sans text-sm leading-6 text-[#AAA3BB] md:text-[15px]">
              Pilih kompetisi, dukung kandidat favoritmu, dan ikuti setiap
              perkembangan suara secara langsung.
            </p>
          </header>

          {loading ? (
            <LoadingState label="MEMUAT ARENA..." />
          ) : error ? (
            <ErrorState message={error} onRetry={handleRetry} />
          ) : arenas.length === 0 ? (
            <EmptyState
              icon={Trophy}
              title="Belum ada arena"
              description="Arena kompetisi yang tersedia akan tampil di sini."
            />
          ) : (
            <div className="mt-8 flex flex-col items-center md:mt-9">
              <section
                aria-roledescription="carousel"
                aria-label="Daftar Arena Kompetisi"
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={finishPointerDrag}
                onPointerCancel={finishPointerDrag}
                onClickCapture={handleClickCapture}
                className={`relative flex h-[480px] w-full items-center justify-center overflow-hidden touch-pan-y sm:h-[540px] lg:h-[590px] ${
                  arenas.length > 1
                    ? isDragging
                      ? "cursor-grabbing"
                      : "cursor-grab"
                    : ""
                }`}
                style={{ perspective: "1400px" }}
              >
                <div
                  className="relative h-[460px] w-full sm:h-[510px] lg:h-[550px]"
                  style={{ transformStyle: "preserve-3d" }}
                >
                  {arenas.map((arena, index) => {
                    const offset = index - safeActiveIndex;
                    const absOffset = Math.abs(offset);

                    if (absOffset > 3) return null;

                    const isActive = offset === 0;
                    const isOuter = absOffset === 2;
                    const isHiddenEdge = absOffset >= 3;

                    const scale = isActive
                      ? 1
                      : absOffset === 1
                        ? 0.83
                        : absOffset === 2
                          ? 0.68
                          : 0.58;

                    const translateStepPct = isActive
                      ? 0
                      : absOffset === 1
                        ? offset * 80
                        : offset * 124;

                    const rotateY = prefersReducedMotion
                      ? 0
                      : isActive
                        ? 0
                        : absOffset === 1
                          ? offset * -17
                          : offset * -23;

                    const translateZ = prefersReducedMotion
                      ? 0
                      : isActive
                        ? 0
                        : absOffset === 1
                          ? -75
                          : -170;

                    const opacity = isActive
                      ? 1
                      : absOffset === 1
                        ? 0.72
                        : isOuter
                          ? 0.34
                          : 0;

                    const dragShiftPx = isDragging ? dragOffset * 0.65 : 0;

                    const transitionClass =
                      isDragging || prefersReducedMotion
                        ? "transition-none"
                        : "transition-[transform,opacity,filter] duration-[600ms] ease-[cubic-bezier(0.22,1,0.36,1)]";

                    return (
                      <div
                        key={arena.id}
                        aria-hidden={!isActive && absOffset > 1}
                        className={`absolute left-1/2 top-0 h-full w-[82vw] max-w-[350px] sm:w-[370px] sm:max-w-none lg:w-[410px] ${transitionClass} ${
                          isOuter ? "hidden lg:block" : ""
                        } ${isHiddenEdge ? "pointer-events-none" : ""}`}
                        style={{
                          transform: `translate3d(calc(-50% + ${translateStepPct}% + ${dragShiftPx}px), 0, ${translateZ}px) scale(${scale}) rotateY(${rotateY}deg)`,
                          opacity,
                          zIndex: 30 - absOffset * 10,
                          filter: isActive
                            ? "none"
                            : absOffset === 1
                              ? "brightness(0.76)"
                              : "brightness(0.55)",
                          pointerEvents: absOffset <= 1 ? "auto" : "none",
                        }}
                      >
                        <ArenaCard
                          arena={arena}
                          active={isActive}
                          onSelect={() => setActiveIndex(index)}
                        />
                      </div>
                    );
                  })}
                </div>
              </section>

              {arenas.length > 1 && (
                <div className="mt-4 flex flex-col items-center gap-3.5">
                  <div className="flex items-center justify-center gap-4 sm:gap-6">
                    <button
                      type="button"
                      onClick={goToPrevious}
                      aria-label="Arena sebelumnya"
                      className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#332A49] bg-[#19152A] text-[#F7F4FC] transition-colors duration-200 hover:border-[#8052E8] hover:bg-[#211B38] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8052E8]"
                    >
                      <ChevronLeft size={18} strokeWidth={1.75} />
                    </button>

                    <div
                      className="flex items-center gap-1.5"
                      role="tablist"
                      aria-label="Indikator halaman arena"
                    >
                      {arenas.map((arena, index) => {
                        const selected = index === safeActiveIndex;
                        return (
                          <button
                            key={arena.id}
                            type="button"
                            role="tab"
                            aria-selected={selected}
                            aria-label={`Pilih arena ${index + 1}: ${arena.name}`}
                            onClick={() => setActiveIndex(index)}
                            className={`h-1.5 rounded-[3px] transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8052E8] ${
                              selected
                                ? "w-7 bg-[#8052E8] shadow-[0_0_12px_rgba(128,82,232,0.7)]"
                                : "w-2 bg-[#332A49] hover:bg-[#777087]"
                            }`}
                          />
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      onClick={goToNext}
                      aria-label="Arena berikutnya"
                      className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#332A49] bg-[#19152A] text-[#F7F4FC] transition-colors duration-200 hover:border-[#8052E8] hover:bg-[#211B38] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8052E8]"
                    >
                      <ChevronRight size={18} strokeWidth={1.75} />
                    </button>
                  </div>

                  <p className="font-mono text-[11px] tracking-[0.14em] text-[#777087]">
                    {String(safeActiveIndex + 1).padStart(2, "0")} /{" "}
                    {String(arenas.length).padStart(2, "0")}
                    {activeArena ? ` — ${activeArena.name}` : ""}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </AppShell>
  );
}
