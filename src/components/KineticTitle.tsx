import React from "react";
import {
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { FONTS } from "../tokens/fonts";
import { COLORS } from "../tokens/theme";
import type { WordToken } from "../types/timeline";

interface KineticTitleProps {
  words: WordToken[];
  subtext?: string;
  sceneStartFrame: number;
  fontSize?: number;
  /** override the display font (e.g. calligraphy) */
  fontFamily?: string;
  /** "stack": one huge word per line for full-screen typo beats */
  variant?: "flow" | "stack";
}

function buildKashidaWord(token: WordToken, progress: number): string {
  if (!token.kashida || token.kashida.count <= 0) return token.text;
  const count = Math.round(token.kashida.count * progress);
  if (count <= 0) return token.text;
  const idx = Math.max(0, Math.min(token.text.length, token.kashida.index));
  return token.text.slice(0, idx) + "ـ".repeat(count) + token.text.slice(idx);
}

/** Frame (relative to scene start) the word appears: spoken time or stagger */
function wordDelay(token: WordToken, idx: number, fps: number): number {
  if (token.atSec !== undefined) return Math.max(0, Math.round(token.atSec * fps) - 2);
  return idx * 4;
}

/** Rough visual length (tatweel at full stretch counts ~0.6 of a letter) */
function visualLength(t: WordToken) {
  return t.text.length + (t.kashida ? t.kashida.count * 0.6 : 0);
}

export const KineticTitle: React.FC<KineticTitleProps> = ({
  words,
  subtext,
  sceneStartFrame,
  fontSize = 104,
  fontFamily,
  variant = "flow",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const localFrame = frame - sceneStartFrame;
  const stack = variant === "stack";

  const lastDelay = Math.max(...words.map((w, i) => wordDelay(w, i, fps)), 0);
  const subStart = lastDelay + 6;
  const subProgress = spring({
    frame: Math.max(0, localFrame - subStart),
    fps,
    config: { damping: 16, stiffness: 150 },
  });

  return (
    <div
      dir="rtl"
      lang="ar"
      style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: stack ? 0 : 22, width: "100%" }}
    >
      <div
        dir="rtl"
        lang="ar"
        style={{
          display: "flex",
          flexDirection: stack ? "column" : "row",
          flexWrap: stack ? "nowrap" : "wrap",
          justifyContent: "center",
          alignItems: stack ? "center" : "baseline",
          columnGap: 24,
          rowGap: stack ? 0 : 6,
          textAlign: "center",
        }}
      >
        {words.map((token, idx) => {
          const delay = wordDelay(token, idx, fps);
          const pop = spring({
            frame: Math.max(0, localFrame - delay),
            fps,
            config: stack
              ? { damping: 10, stiffness: 220, mass: 0.7 }
              : { damping: 12, stiffness: 200, mass: 0.7 },
          });
          const visible = localFrame >= delay;
          const translateY = interpolate(pop, [0, 1], [stack ? 70 : 36, 0]);
          const scale = interpolate(pop, [0, 1], [stack ? 0.6 : 0.8, 1]);
          const rot = stack ? interpolate(pop, [0, 1], [idx % 2 ? 6 : -6, 0]) : 0;

          const kDur = Math.round((token.kashida?.durationSec ?? 0.9) * fps);
          const kashidaProgress = token.kashida
            ? interpolate(localFrame - delay - 3, [0, kDur], [0, 1], {
                easing: Easing.out(Easing.cubic),
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              })
            : 0;

          // full-screen beats: each line sized to fill ~860px width
          const size = stack
            ? Math.min(340, Math.max(130, 1500 / Math.max(2.5, visualLength(token))))
            : token.mono
              ? Math.round(fontSize * 0.86)
              : fontSize;

          return (
            <span
              key={`${token.text}-${idx}`}
              dir={token.mono ? "ltr" : "rtl"}
              style={{
                display: "inline-block",
                fontFamily: token.mono ? FONTS.mono : fontFamily ?? FONTS.display,
                fontWeight: FONTS.displayWeight,
                fontSize: size,
                lineHeight: stack ? 1.02 : 1.22,
                color: token.highlight ? COLORS.textHighlight : COLORS.textPunchline,
                textShadow: stack
                  ? "0 10px 0 #140207, 0 22px 40px rgba(15, 2, 6, 0.7)"
                  : COLORS.hardShadow,
                transform: `translateY(${translateY}px) scale(${scale}) rotate(${rot}deg)`,
                opacity: visible ? Math.min(1, pop * 1.6) : 0,
                whiteSpace: "nowrap",
              }}
            >
              {buildKashidaWord(token, kashidaProgress)}
            </span>
          );
        })}
      </div>

      {subtext ? (
        <div
          dir="rtl"
          lang="ar"
          style={{
            fontFamily: FONTS.body,
            fontWeight: 600,
            fontSize: Math.round(fontSize * 0.44),
            lineHeight: 1.45,
            color: COLORS.textSecondary,
            textShadow: "0 3px 12px rgba(15, 2, 6, 0.75)",
            textAlign: "center",
            transform: `translateY(${interpolate(subProgress, [0, 1], [22, 0])}px)`,
            opacity: localFrame >= subStart ? subProgress : 0,
            unicodeBidi: "plaintext",
          }}
        >
          {subtext}
        </div>
      ) : null}
    </div>
  );
};
