"use client";

import { useCallback, useSyncExternalStore } from "react";
import { Mic, MicOff, Volume2, VolumeX } from "lucide-react";

const STORAGE_KEY = "ajak_main_audio_prefs";
const PREFS_EVENT = "ajak:audio-prefs-changed";

const DEFAULT_PREFS = {
  soundEnabled: true,
  voiceEnabled: true,
};

let cachedRaw = null;
let cachedSnapshot = DEFAULT_PREFS;

function readPrefsSnapshot() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedSnapshot;
    cachedRaw = raw;
    if (!raw) {
      cachedSnapshot = DEFAULT_PREFS;
      return cachedSnapshot;
    }
    const parsed = JSON.parse(raw);
    cachedSnapshot = {
      soundEnabled:
        typeof parsed.soundEnabled === "boolean" ? parsed.soundEnabled : true,
      voiceEnabled:
        typeof parsed.voiceEnabled === "boolean" ? parsed.voiceEnabled : true,
    };
    return cachedSnapshot;
  } catch {
    return DEFAULT_PREFS;
  }
}

function getServerSnapshot() {
  return DEFAULT_PREFS;
}

function subscribePrefs(callback) {
  function onStorage(event) {
    if (event.key === STORAGE_KEY) callback();
  }
  window.addEventListener("storage", onStorage);
  window.addEventListener(PREFS_EVENT, callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(PREFS_EVENT, callback);
  };
}

export function useAudioPreferences() {
  const prefs = useSyncExternalStore(
    subscribePrefs,
    readPrefsSnapshot,
    getServerSnapshot
  );

  const updatePrefs = useCallback((patch) => {
    try {
      const next = { ...readPrefsSnapshot(), ...patch };
      const serialized = JSON.stringify(next);
      window.localStorage.setItem(STORAGE_KEY, serialized);
      cachedRaw = serialized;
      cachedSnapshot = next;
      window.dispatchEvent(new Event(PREFS_EVENT));
    } catch {
      // Ignore storage errors
    }
  }, []);

  const toggleSound = useCallback(() => {
    updatePrefs({ soundEnabled: !readPrefsSnapshot().soundEnabled });
  }, [updatePrefs]);

  const toggleVoice = useCallback(() => {
    updatePrefs({ voiceEnabled: !readPrefsSnapshot().voiceEnabled });
  }, [updatePrefs]);

  return {
    soundEnabled: prefs.soundEnabled,
    voiceEnabled: prefs.voiceEnabled,
    toggleSound,
    toggleVoice,
  };
}

export default function SoundControl({ compact = false }) {
  const { soundEnabled, voiceEnabled, toggleSound, toggleVoice } =
    useAudioPreferences();

  return (
    <div className="inline-flex items-center gap-1.5">
      <button
        type="button"
        onClick={toggleSound}
        aria-pressed={soundEnabled}
        title={soundEnabled ? "Matikan efek suara" : "Aktifkan efek suara"}
        aria-label={soundEnabled ? "Matikan efek suara" : "Aktifkan efek suara"}
        className={`inline-flex items-center gap-1.5 rounded-[10px] border px-2.5 py-2 text-xs font-medium transition-colors ${
          soundEnabled
            ? "border-[#8052E8]/45 bg-[#211B38] text-[#C4A9FF] hover:border-[#A783FF]"
            : "border-[#332A49] bg-[#19152A] text-[#777087] hover:text-[#AAA3BB]"
        }`}
      >
        {soundEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
        {!compact && <span>SFX</span>}
      </button>

      <button
        type="button"
        onClick={toggleVoice}
        aria-pressed={voiceEnabled}
        title={
          voiceEnabled
            ? "Matikan pengumuman suara"
            : "Aktifkan pengumuman suara"
        }
        aria-label={
          voiceEnabled
            ? "Matikan pengumuman suara"
            : "Aktifkan pengumuman suara"
        }
        className={`inline-flex items-center gap-1.5 rounded-[10px] border px-2.5 py-2 text-xs font-medium transition-colors ${
          voiceEnabled
            ? "border-[#8052E8]/45 bg-[#211B38] text-[#C4A9FF] hover:border-[#A783FF]"
            : "border-[#332A49] bg-[#19152A] text-[#777087] hover:text-[#AAA3BB]"
        }`}
      >
        {voiceEnabled ? <Mic size={14} /> : <MicOff size={14} />}
        {!compact && <span>Voice</span>}
      </button>
    </div>
  );
}
