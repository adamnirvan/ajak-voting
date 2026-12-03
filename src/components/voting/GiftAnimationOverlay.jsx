"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { X } from "lucide-react";
import { getGiftConfig } from "@/constants/gifts";
import { useAudioPreferences } from "@/components/shared/SoundControl";
import SoundControl from "@/components/shared/SoundControl";
import GiftAnnouncement from "@/components/voting/GiftAnnouncement";

const RAIN_PARTICLES = [
  { id: 1, left: "8%", delay: "0ms", duration: "2700ms", drift: "-18px", spin: "-16deg", size: 42 },
  { id: 2, left: "18%", delay: "220ms", duration: "2900ms", drift: "14px", spin: "18deg", size: 36 },
  { id: 3, left: "28%", delay: "110ms", duration: "2500ms", drift: "-12px", spin: "-12deg", size: 44 },
  { id: 4, left: "40%", delay: "360ms", duration: "2800ms", drift: "20px", spin: "20deg", size: 34 },
  { id: 5, left: "58%", delay: "160ms", duration: "2600ms", drift: "-16px", spin: "-18deg", size: 40 },
  { id: 6, left: "70%", delay: "300ms", duration: "2950ms", drift: "18px", spin: "14deg", size: 46 },
  { id: 7, left: "82%", delay: "80ms", duration: "2550ms", drift: "-14px", spin: "-20deg", size: 38 },
  { id: 8, left: "91%", delay: "260ms", duration: "2750ms", drift: "12px", spin: "15deg", size: 34 },
];

function speakIndonesianAnnouncement(text) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return false;
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "id-ID";
    utterance.rate = 1.0;
    utterance.pitch = 1.02;

    const voices = window.speechSynthesis.getVoices();
    const indonesianVoice = voices.find((voice) =>
      voice.lang?.toLowerCase().startsWith("id")
    );
    if (indonesianVoice) {
      utterance.voice = indonesianVoice;
    }

    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    return false;
  }
}

export default function GiftAnimationOverlay({ order, onComplete }) {
  const items = useMemo(() => order?.items || [], [order]);
  const [stepIndex, setStepIndex] = useState(0);
  const [fadingOut, setFadingOut] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);

  const { soundEnabled, voiceEnabled } = useAudioPreferences();
  const audioRef = useRef(null);
  const voiceTimerRef = useRef(null);
  const spokenForOrderRef = useRef(null);

  const activeItem = items[stepIndex] || items[0];
  const giftName = activeItem?.gift?.name || "Gift";
  const config = getGiftConfig(giftName);
  const activeGiftImage = activeItem?.gift?.imageUrl || config.imageUrl;

  const supporterName = order?.supporterName || "Supporter";
  const candidateName = order?.candidate?.name || "Kandidat";
  const totalVotes = order?.totalVotes ?? 0;

  const giftSummary = useMemo(
    () =>
      items
        .map((item) => `${item.quantity} ${item.gift?.name || "Gift"}`)
        .join(", "),
    [items]
  );

  const announcementText = `${supporterName} mengirim ${giftSummary} kepada ${candidateName}. Total dukungan bertambah ${totalVotes.toLocaleString("id-ID")} vote!`;

  const stopAudioAndVoice = useCallback(() => {
    if (voiceTimerRef.current) {
      window.clearTimeout(voiceTimerRef.current);
      voiceTimerRef.current = null;
    }
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = "";
      audioRef.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }, []);

  const playSoundAndVoice = useCallback(
    (allowVoice) => {
      if (soundEnabled) {
        if (audioRef.current) {
          audioRef.current.pause();
          audioRef.current.src = "";
        }
        const audio = new Audio(config.soundUrl);
        audio.volume = 0.72;
        audioRef.current = audio;

        audio
          .play()
          .then(() => {
            setAutoplayBlocked(false);
          })
          .catch(() => {
            setAutoplayBlocked(true);
          });
      }

      if (allowVoice && voiceEnabled && spokenForOrderRef.current !== order?.id) {
        spokenForOrderRef.current = order?.id;
        const delayMs = soundEnabled ? 850 : 120;
        voiceTimerRef.current = window.setTimeout(() => {
          speakIndonesianAnnouncement(announcementText);
        }, delayMs);
      }
    },
    [soundEnabled, voiceEnabled, config.soundUrl, order?.id, announcementText]
  );

  // Trigger synchronized sound effect (Phase 5) & voice announcement (Phase 6)
  useEffect(() => {
    if (!order || items.length === 0) return;

    const triggerTimer = window.setTimeout(() => {
      playSoundAndVoice(stepIndex === 0);
    }, 60);

    return () => {
      window.clearTimeout(triggerTimer);
    };
  }, [order, items.length, stepIndex, playSoundAndVoice]);

  // Multi-gift rotation & Phase 7 completion fade-out
  useEffect(() => {
    if (!order || items.length === 0) return;

    const perItemMs = items.length > 1 ? 2600 : 5800;
    const totalMs = Math.min(9200, items.length * perItemMs);

    const cycleInterval =
      items.length > 1
        ? window.setInterval(() => {
            setStepIndex((prev) => (prev + 1) % items.length);
          }, perItemMs)
        : null;

    const fadeTimer = window.setTimeout(() => {
      setFadingOut(true);
    }, Math.max(800, totalMs - 450));

    const doneTimer = window.setTimeout(() => {
      stopAudioAndVoice();
      onComplete?.();
    }, totalMs);

    return () => {
      if (cycleInterval) window.clearInterval(cycleInterval);
      window.clearTimeout(fadeTimer);
      window.clearTimeout(doneTimer);
    };
  }, [order, items.length, onComplete, stopAudioAndVoice]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopAudioAndVoice();
    };
  }, [stopAudioAndVoice]);

  if (!order || items.length === 0) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`pointer-events-none fixed inset-0 z-50 flex flex-col items-center justify-end px-4 pb-24 transition-opacity duration-500 sm:justify-center sm:pb-0 ${
        fadingOut ? "opacity-0" : "opacity-100"
      }`}
    >
      {/* PHASE 2 — Lighting Activation: colored illuminated border & subtle inner shadow */}
      <div
        className="gift-anim-border pointer-events-none fixed inset-0"
        style={{
          boxShadow: `inset 0 0 0 2px ${config.border}, inset 0 0 90px ${config.glow}`,
          animation: "gift-border-pulse 2.2s ease-in-out infinite",
        }}
        aria-hidden="true"
      />

      {/* PHASE 4 — Gift Rain / Controlled 3D Gift Particles */}
      <div
        className="pointer-events-none fixed inset-0 overflow-hidden"
        aria-hidden="true"
      >
        {RAIN_PARTICLES.map((particle) => (
          <div
            key={`${config.key}-${particle.id}`}
            className="gift-anim-particle absolute bottom-12"
            style={{
              left: particle.left,
              width: `${particle.size}px`,
              height: `${particle.size}px`,
              "--drift-x": particle.drift,
              "--spin-deg": particle.spin,
              animation: `gift-rain-rise ${particle.duration} cubic-bezier(0.22, 1, 0.36, 1) ${particle.delay} infinite`,
            }}
          >
            <Image
              src={activeGiftImage}
              alt=""
              width={particle.size}
              height={particle.size}
              className="h-full w-full object-contain drop-shadow-md"
            />
          </div>
        ))}
      </div>

      {/* PHASE 3 & 6 — Central 3D Gift Reveal + Indonesian Announcement */}
      <div
        className="pointer-events-auto relative w-full max-w-sm overflow-hidden rounded-2xl border bg-[#19152A]/95 p-5 shadow-[0_28px_70px_-12px_rgba(0,0,0,0.92)] backdrop-blur-md"
        style={{
          borderColor: config.border,
          boxShadow: `0 28px 70px -12px rgba(0, 0, 0, 0.92), 0 0 40px -14px ${config.glow}`,
        }}
      >
        <div className="flex items-center justify-between gap-2">
          <SoundControl compact />

          <button
            type="button"
            onClick={() => {
              stopAudioAndVoice();
              onComplete?.();
            }}
            aria-label="Tutup animasi gift"
            className="rounded-lg border border-[#332A49] bg-[#211B38] p-1.5 text-[#AAA3BC] transition-colors hover:text-[#F7F4FC]"
          >
            <X size={15} />
          </button>
        </div>

        {/* 3D Primary Gift Reveal */}
        <div className="relative mx-auto mt-2 flex h-32 w-32 items-center justify-center">
          <div
            className="gift-anim-ring absolute inset-2 rounded-full border"
            style={{
              borderColor: config.accent,
              animation: "gift-ring-pulse 1600ms ease-out infinite",
            }}
            aria-hidden="true"
          />

          <div
            key={`${config.key}-${stepIndex}`}
            className="gift-anim-reveal relative flex h-28 w-28 items-center justify-center rounded-2xl border p-3"
            style={{
              backgroundColor: config.surface,
              borderColor: config.border,
              animation: "gift-reveal-3d 480ms cubic-bezier(0.22, 1, 0.36, 1)",
            }}
          >
            <Image
              src={activeGiftImage}
              alt={giftName}
              fill
              sizes="112px"
              className="object-contain p-2 drop-shadow-[0_12px_20px_rgba(0,0,0,0.5)]"
            />
          </div>
        </div>

        <GiftAnnouncement
          message={announcementText}
          accentColor={config.accent}
          totalVotes={totalVotes}
          autoplayBlocked={autoplayBlocked}
          onManualPlayAudio={() => {
            spokenForOrderRef.current = null;
            playSoundAndVoice(true);
          }}
        />

        {items.length > 1 && (
          <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5 border-t border-[#332A49] pt-3">
            {items.map((item, idx) => (
              <span
                key={`${item.gift?.name || "gift"}-${idx}`}
                className={`rounded-md px-2 py-0.5 font-mono text-[11px] ${
                  idx === stepIndex
                    ? "bg-[#8052E8] text-[#F7F4FC]"
                    : "bg-[#211B38] text-[#AAA3BC]"
                }`}
              >
                {item.quantity}× {item.gift?.name}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
