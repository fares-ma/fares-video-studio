import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONTS } from "../../tokens/fonts";
import { COLORS } from "../../tokens/theme";

/**
 * Series countdown: a wall calendar page, the last `crossDays` boxes get
 * crossed out in ink one after another, and the big "days left" number
 * ticks down with them.
 */
export const CountdownCard: React.FC<{
  daysLeft: number;
  label?: string;
  crossDays?: number;
  sceneStartFrame: number;
}> = ({ daysLeft, label = "يوم على الجيش", crossDays = 1, sceneStartFrame }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame - sceneStartFrame;
  const enter = spring({ frame: t, fps, config: { damping: 14, stiffness: 160 } });
  const total = 35;
  const startLeft = daysLeft + crossDays;
  const firstCross = 14;
  const crossed = (i: number) => {
    // boxes are days; box i is "past" when i < total - left
    const already = total - startLeft;
    if (i < already) return 1;
    const k = i - already;
    if (k >= crossDays) return 0;
    return interpolate(t, [firstCross + k * 9, firstCross + k * 9 + 7], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  };
  let ticked = 0;
  for (let k = 0; k < crossDays; k++) if (t >= firstCross + k * 9 + 7) ticked++;
  const shownLeft = startLeft - ticked;
  const bump = spring({ frame: t - (firstCross + (ticked - 1) * 9 + 6), fps, config: { damping: 8, stiffness: 300, mass: 0.5 } });

  return (
    <div
      style={{
        width: 820,
        backgroundColor: COLORS.textPunchline,
        borderRadius: 26,
        padding: "0 0 30px",
        boxShadow: "0 14px 0 #140207, 0 30px 60px rgba(10,1,4,0.6)",
        transform: `translateY(${(1 - enter) * 60}px) rotate(${(1 - enter) * -4}deg)`,
        opacity: enter,
        overflow: "hidden",
      }}
    >
      <div style={{ backgroundColor: "#B23A3A", height: 70, display: "flex", alignItems: "center", justifyContent: "center", gap: 120 }}>
        {[0, 1].map((r) => (
          <span key={r} style={{ width: 22, height: 44, borderRadius: 11, backgroundColor: "#2A1014", marginTop: -40, border: "4px solid #F2E6D8" }} />
        ))}
      </div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 28, padding: "18px 0 6px" }} dir="rtl">
        <div
          style={{
            fontFamily: FONTS.mono,
            fontWeight: 700,
            fontSize: 150,
            lineHeight: 1,
            color: "#B23A3A",
            transform: `scale(${1 + 0.18 * (1 - bump) * (ticked > 0 ? 1 : 0)})`,
          }}
        >
          {shownLeft}
        </div>
        <div style={{ fontFamily: FONTS.display, fontWeight: 700, fontSize: 52, color: "#1B0309", maxWidth: 360, lineHeight: 1.15 }}>{label}</div>
      </div>
      <div dir="rtl" style={{ display: "grid", gridTemplateColumns: "repeat(7, 86px)", gap: 10, justifyContent: "center", padding: "10px 0 0" }}>
        {Array.from({ length: total }, (_, i) => {
          const c = crossed(i);
          return (
            <div key={i} style={{ position: "relative", height: 62, borderRadius: 8, backgroundColor: "#E6D2BC", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONTS.mono, fontSize: 24, color: "#6B5848" }}>
              {i + 1}
              {c > 0 ? (
                <svg width={86} height={62} style={{ position: "absolute", inset: 0 }}>
                  <path d={`M 14 12 L ${14 + 58 * Math.min(1, c * 2)} ${12 + 38 * Math.min(1, c * 2)}`} stroke="#B23A3A" strokeWidth={7} strokeLinecap="round" />
                  {c > 0.5 ? <path d={`M 72 12 L ${72 - 58 * (c - 0.5) * 2} ${12 + 38 * (c - 0.5) * 2}`} stroke="#B23A3A" strokeWidth={7} strokeLinecap="round" /> : null}
                </svg>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
};
