import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONTS } from "../../tokens/fonts";
import { COLORS } from "../../tokens/theme";

/**
 * To-do list on notebook paper: done items get a hand-drawn gold tick and a
 * strike-through, one after another (or exactly at `tickAtSec`).
 */
export const ChecklistCard: React.FC<{
  title?: string;
  items: { text: string; done?: boolean }[];
  tickAtSec?: number[];
  sceneStartFrame: number;
}> = ({ title, items, tickAtSec, sceneStartFrame }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame - sceneStartFrame;
  const enter = spring({ frame: t, fps, config: { damping: 14, stiffness: 160 } });
  let doneIdx = 0;
  return (
    <div
      dir="rtl"
      style={{
        width: 820,
        backgroundColor: COLORS.textPunchline,
        backgroundImage: "repeating-linear-gradient(transparent 0 67px, rgba(150,120,95,0.35) 67px 69px)",
        borderRadius: 18,
        padding: "30px 44px 34px",
        boxShadow: "0 14px 0 #140207, 0 30px 60px rgba(10,1,4,0.6)",
        transform: `translateY(${(1 - enter) * 60}px) rotate(${(1 - enter) * 3 - 1}deg)`,
        opacity: enter,
      }}
    >
      {title ? (
        <div style={{ fontFamily: FONTS.display, fontWeight: 700, fontSize: 50, color: "#1B0309", marginBottom: 12 }}>{title}</div>
      ) : null}
      {items.map((it, i) => {
        const appear = interpolate(t, [6 + i * 5, 12 + i * 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        let tick = 0;
        if (it.done) {
          const at = tickAtSec?.[doneIdx] !== undefined ? Math.round(tickAtSec[doneIdx] * fps) : 24 + doneIdx * 14;
          doneIdx++;
          tick = interpolate(t, [at, at + 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        }
        return (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 22, height: 69, opacity: appear }}>
            <svg width={52} height={52} viewBox="0 0 52 52" style={{ flex: "none" }}>
              <rect x={4} y={4} width={44} height={44} rx={9} fill="none" stroke="#1B0309" strokeWidth={5} />
              {tick > 0 ? (
                <path
                  d="M 12 27 L 22 38 L 44 10"
                  fill="none"
                  stroke={COLORS.textHighlightDark}
                  strokeWidth={8}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeDasharray={60}
                  strokeDashoffset={60 * (1 - tick)}
                />
              ) : null}
            </svg>
            <div
              dir="auto"
              style={{
                position: "relative",
                fontFamily: FONTS.body,
                fontWeight: 600,
                fontSize: 40,
                color: tick >= 1 ? "#8A7663" : "#1B0309",
                unicodeBidi: "plaintext",
              }}
            >
              {it.text}
              <div style={{ position: "absolute", right: 0, top: "52%", height: 5, width: `${tick * 100}%`, backgroundColor: "#8A7663", borderRadius: 3 }} />
            </div>
          </div>
        );
      })}
    </div>
  );
};
