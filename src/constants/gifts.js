export function normalizeGiftType(name = "") {
  const lower = String(name).toLowerCase();
  if (lower.includes("rose") || lower.includes("mawar")) return "rose";
  if (lower.includes("lion") || lower.includes("singa")) return "lion";
  if (lower.includes("t-rex") || lower.includes("trex") || lower.includes("dino")) return "trex";
  if (lower.includes("diamond") || lower.includes("berlian")) return "diamond";
  return "default";
}

export const GIFT_CONFIG = {
  rose: {
    key: "rose",
    label: "Rose",
    accent: "#FB7185",
    glow: "rgba(251, 113, 133, 0.45)",
    surface: "rgba(251, 113, 133, 0.14)",
    border: "rgba(251, 113, 133, 0.45)",
    imageUrl: "/images/gifts/rose.png",
    soundUrl: "/sounds/rose.wav",
    particleMode: "petals",
  },
  lion: {
    key: "lion",
    label: "Lion",
    accent: "#F59E0B",
    glow: "rgba(245, 158, 11, 0.50)",
    surface: "rgba(245, 158, 11, 0.14)",
    border: "rgba(245, 158, 11, 0.50)",
    imageUrl: "/images/gifts/lion.png",
    soundUrl: "/sounds/lion.wav",
    particleMode: "burst",
  },
  trex: {
    key: "trex",
    label: "T-Rex",
    accent: "#32C98B",
    glow: "rgba(50, 201, 139, 0.45)",
    surface: "rgba(50, 201, 139, 0.14)",
    border: "rgba(50, 201, 139, 0.45)",
    imageUrl: "/images/gifts/trex.png",
    soundUrl: "/sounds/trex.wav",
    particleMode: "energy",
  },
  diamond: {
    key: "diamond",
    label: "Diamond",
    accent: "#38BDF8",
    glow: "rgba(167, 131, 255, 0.45)",
    surface: "rgba(56, 189, 248, 0.14)",
    border: "rgba(56, 189, 248, 0.48)",
    imageUrl: "/images/gifts/diamond.png",
    soundUrl: "/sounds/diamond.wav",
    particleMode: "crystal",
  },
  default: {
    key: "default",
    label: "Gift",
    accent: "#A783FF",
    glow: "rgba(128, 82, 232, 0.45)",
    surface: "rgba(128, 82, 232, 0.14)",
    border: "rgba(167, 131, 255, 0.45)",
    imageUrl: "/images/gifts/diamond.png",
    soundUrl: "/sounds/diamond.wav",
    particleMode: "crystal",
  },
};

export function getGiftConfig(name = "") {
  const key = normalizeGiftType(name);
  return GIFT_CONFIG[key] || GIFT_CONFIG.default;
}
