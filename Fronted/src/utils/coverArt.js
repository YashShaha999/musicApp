const COVER_PALETTES = [
  {
    gradient: "linear-gradient(135deg, #1ed760 0%, #0d9488 55%, #0f172a 100%)",
    glow: "rgba(30, 215, 96, 0.28)",
    accent: "#2ee578",
  },
  {
    gradient: "linear-gradient(135deg, #f97316 0%, #e11d48 58%, #3b0764 100%)",
    glow: "rgba(244, 63, 94, 0.3)",
    accent: "#fb7185",
  },
  {
    gradient: "linear-gradient(135deg, #eab308 0%, #ea580c 55%, #451a03 100%)",
    glow: "rgba(245, 158, 11, 0.28)",
    accent: "#fbbf24",
  },
  {
    gradient: "linear-gradient(135deg, #06b6d4 0%, #2563eb 55%, #1e1b4b 100%)",
    glow: "rgba(6, 182, 212, 0.28)",
    accent: "#22d3ee",
  },
  {
    gradient: "linear-gradient(135deg, #ec4899 0%, #8b5cf6 55%, #1e1b4b 100%)",
    glow: "rgba(168, 85, 247, 0.3)",
    accent: "#c084fc",
  },
  {
    gradient: "linear-gradient(135deg, #10b981 0%, #0284c7 58%, #090d16 100%)",
    glow: "rgba(16, 185, 129, 0.28)",
    accent: "#34d399",
  },
  {
    gradient: "linear-gradient(135deg, #f43f5e 0%, #9333ea 58%, #18181b 100%)",
    glow: "rgba(244, 63, 94, 0.28)",
    accent: "#f472b6",
  },
];

export function getCoverStyle(seed = "") {
  const str = String(seed || "music");
  let hash = 0;
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash * 31 + str.charCodeAt(i)) >>> 0;
  }
  return COVER_PALETTES[hash % COVER_PALETTES.length];
}
