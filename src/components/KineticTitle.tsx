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
  align?: "center" | "right";
}

function buildKashidaWord(token: WordToken, progress: number): string {
  if (!token.kashida || token.kashida.count <= 0) return token.text;
  const count = Math.round(
    interpolate(progress, [0, 1], [0, token.kashida.count], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    })
  );
  if (count <= 0) return token.text;
  const idx = Math.max(0, Math.min(token.text.length, token.kashida.index));
  const tatweel = "\u0640".repeat(count);
  return token.text.slice(0, idx) + tatweel + token.text.slice(idx);
}

export const KineticTitle: React.FC<KineticTitleProps> = ({
  words,
  subtext,
  sceneStartFrame,
  fontSize = 84,
  align = "center",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const localFrame = Math.max(0, frame - sceneStartFrame);

  // Subtext enters right after headline words settle
  const subtextStart = Math.min(18, words.length * 4 + 3);
  const subProgress = spring({
    frame: Math.max(0, localFrame - subtextStart),
    fps,
    config: { damping: 16, stiffness: 150 },
  });
  const subY = interpolate(subProgress, [0, 1], [22, 0]);

  return (
    <div
      dir="rtl"
      lang="ar"
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: align === "center" ? "center" : "flex-start",
        gap: 18,
        width: "100%",
      }}
    >
      <div
        dir="rtl"
        lang="ar"
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: align === "center" ? "center" : "flex-start",
          alignItems: "baseline",
          columnGap: 20,
          rowGap: 10,
          textAlign: align === "center" ? "center" : "right",
        }}
      >
        {words.map((token, idx) => {
          const delay = idx * 4;
          const pop = spring({
            frame: Math.max(0, localFrame - delay),
            fps,
            config: { damping: 13, stiffness: 180, mass: 0.75 },
          });
          const translateY = interpolate(pop, [0, 1], [30, 0]);
          const scale = interpolate(pop, [0, 1], [0.86, 1]);
          const opacity = interpolate(localFrame - delay, [0, 5], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });

          const kashidaProgress = token.kashida
            ? interpolate(localFrame - delay - 4, [0, 26], [0, 1], {
                easing: Easing.out(Easing.cubic),
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              })
            : 0;

          const renderedText = buildKashidaWord(token, kashidaProgress);

          return (
            <span
              key={`${token.text}-${idx}`}
              dir={token.mono ? "ltr" : "rtl"}
              style={{
                display: "inline-block",
                fontFamily: token.mono ? FONTS.mono : FONTS.display,
                fontWeight: 700,
                fontSize: token.mono ? Math.round(fontSize * 0.86) : fontSize,
                lineHeight: 1.25,
                color: token.highlight
                  ? COLORS.textHighlight
                  : COLORS.textPunchline,
                textShadow: COLORS.hardShadow,
                transform: `translateY(${translateY}px) scale(${scale})`,
                opacity,
                whiteSpace: "nowrap",
              }}
            >
              {renderedText}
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
            fontWeight: 500,
            fontSize: Math.round(fontSize * 0.43),
            lineHeight: 1.45,
            color: COLORS.textSecondary,
            textShadow: "0 3px 12px rgba(15, 2, 6, 0.75)",
            textAlign: align === "center" ? "center" : "right",
            transform: `translateY(${subY}px)`,
            opacity: subProgress,
            unicodeBidi: "plaintext",
          }}
        >
          {subtext}
        </div>
      ) : null}
    </div>
  );
};
