export const VIDEO_CONFIG = {
  width: 1080,
  height: 1920,
  fps: 30,
} as const;

export const SAFE_ZONES = {
  top: 180,
  bottom: 340,
  right: 140,
  left: 60,
} as const;

export const COLORS = {
  bgPrimary: "#3B0A16",
  bgCenterGlow: "#4D1020",
  bgVignette: "#1B0309",
  bgCardDark: "#1C181C",
  bgCardBorder: "rgba(242, 230, 216, 0.16)",
  textPunchline: "#F2E6D8",
  textAccentWarm: "#E6D2BC",
  textHighlight: "#F2A93B",
  textHighlightDark: "#C7801E",
  textSecondary: "#B8B8C0",
  mascotBase: "#F5F5F7",
  mascotShade: "#C6C6CC",
  mascotOutline: "#111114",
  stickerRim: "#F2E6D8",
  dropShadow: "rgba(15, 2, 6, 0.65)",
  hardShadow: "0 6px 0 #140207, 0 14px 28px rgba(15, 2, 6, 0.65)",
} as const;
