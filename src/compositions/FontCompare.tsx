import React from "react";
import { AbsoluteFill } from "remotion";
import { loadFont as arefRuqaa } from "@remotion/google-fonts/ArefRuqaa";
import { loadFont as balooBhaijaan } from "@remotion/google-fonts/BalooBhaijaan2";
import { loadFont as changa } from "@remotion/google-fonts/Changa";
import { loadFont as lalezar } from "@remotion/google-fonts/Lalezar";
import { loadFont as lemonada } from "@remotion/google-fonts/Lemonada";
import { loadFont as marhey } from "@remotion/google-fonts/Marhey";
import { loadFont as rakkas } from "@remotion/google-fonts/Rakkas";
import { FONTS } from "../tokens/fonts";
import { COLORS } from "../tokens/theme";

/** Design aid: the same punchline in every candidate headline font. */
const CANDIDATES: { name: string; family: string; weight: number }[] = [
  { name: "1 · Readex Pro (الحالي)", family: FONTS.display, weight: 700 },
  { name: "2 · Lalezar", family: lalezar("normal", { weights: ["400"], subsets: ["arabic"] }).fontFamily, weight: 400 },
  { name: "3 · Aref Ruqaa", family: arefRuqaa("normal", { weights: ["700"], subsets: ["arabic"] }).fontFamily, weight: 700 },
  { name: "4 · Baloo Bhaijaan 2", family: balooBhaijaan("normal", { weights: ["800"], subsets: ["arabic"] }).fontFamily, weight: 800 },
  { name: "5 · Rakkas", family: rakkas("normal", { weights: ["400"], subsets: ["arabic"] }).fontFamily, weight: 400 },
  { name: "6 · Marhey", family: marhey("normal", { weights: ["700"], subsets: ["arabic"] }).fontFamily, weight: 700 },
  { name: "7 · Lemonada", family: lemonada("normal", { weights: ["700"], subsets: ["arabic"] }).fontFamily, weight: 700 },
  { name: "8 · Changa", family: changa("normal", { weights: ["800"], subsets: ["arabic"] }).fontFamily, weight: 800 },
];

export const FontCompare: React.FC = () => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(ellipse 85% 60% at 50% 44%, ${COLORS.bgCenterGlow} 0%, ${COLORS.bgPrimary} 55%, ${COLORS.bgVignette} 100%)`,
      padding: "60px 50px",
      display: "flex",
      flexDirection: "column",
      justifyContent: "space-between",
    }}
  >
    {CANDIDATES.map((c) => (
      <div key={c.name} dir="rtl" lang="ar" style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ fontFamily: "sans-serif", fontSize: 24, color: COLORS.textSecondary, direction: "ltr" }}>{c.name}</div>
        <div
          style={{
            fontFamily: c.family,
            fontWeight: c.weight,
            fontSize: 92,
            lineHeight: 1.25,
            color: COLORS.textPunchline,
            textShadow: COLORS.hardShadow,
            whiteSpace: "nowrap",
          }}
        >
          مش زي ما <span style={{ color: COLORS.textHighlight }}>توقعت!</span> تستـــفادش
        </div>
      </div>
    ))}
  </AbsoluteFill>
);
