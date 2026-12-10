import "@fontsource/readex-pro/600.css";
import "@fontsource/readex-pro/700.css";
import "@fontsource/ibm-plex-sans-arabic/400.css";
import "@fontsource/ibm-plex-sans-arabic/500.css";
import "@fontsource/ibm-plex-sans-arabic/600.css";
import "@fontsource/ibm-plex-sans-arabic/700.css";
import "@fontsource/aref-ruqaa/700.css";
import "@fontsource/jetbrains-mono/500.css";
import "@fontsource/jetbrains-mono/700.css";

export const FONTS = {
  display: "'Readex Pro', sans-serif",
  displayWeight: 700,
  body: "'IBM Plex Sans Arabic', sans-serif",
  mono: "'JetBrains Mono', monospace",
  /** calm calligraphic beats (salawat) */
  calligraphy: "'Aref Ruqaa', serif",
} as const;
