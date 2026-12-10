import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONTS } from "../tokens/fonts";
import { COLORS } from "../tokens/theme";

/**
 * Closing "follow" card: a big follow button, a cursor flies in and taps it,
 * the button flips to "followed" with a little burst.
 */
export const FollowCard: React.FC<{ cta: string; note?: string; sceneStartFrame: number; tapSec?: number }> = ({
  cta,
  note,
  sceneStartFrame,
  tapSec = 1.0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame - sceneStartFrame;
  const tap = Math.round(tapSec * fps);

  const enter = spring({ frame: t - 4, fps, config: { damping: 12, stiffness: 180 } });
  const press = t >= tap && t < tap + 5 ? 0.9 : 1;
  const done = t >= tap + 2;
  const flip = spring({ frame: t - tap - 2, fps, config: { damping: 10, stiffness: 240, mass: 0.6 } });

  // cursor: flies from the lower right to the button, taps, drifts off
  const fly = spring({ frame: t - (tap - 16), fps, config: { damping: 16, stiffness: 120 } });
  const cx = interpolate(fly, [0, 1], [420, 120]) + (t > tap + 6 ? (t - tap - 6) * 6 : 0);
  const cy = interpolate(fly, [0, 1], [420, 40]) + (t > tap + 6 ? (t - tap - 6) * 4 : 0);
  const cursorScale = t >= tap && t < tap + 5 ? 0.85 : 1;

  return (
    <div style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", gap: 30, transform: `scale(${interpolate(enter, [0, 1], [0.6, 1])})`, opacity: enter }}>
      <div
        dir="rtl"
        lang="ar"
        style={{
          position: "relative",
          minWidth: 560,
          padding: "30px 60px",
          borderRadius: 999,
          backgroundColor: done ? COLORS.bgCardDark : COLORS.textHighlight,
          border: done ? `3px solid ${COLORS.textHighlight}` : "3px solid transparent",
          color: done ? COLORS.textHighlight : "#1B0309",
          fontFamily: FONTS.display,
          fontWeight: FONTS.displayWeight,
          fontSize: 76,
          textAlign: "center",
          boxShadow: "0 12px 0 #140207, 0 26px 50px rgba(10,1,4,0.6)",
          transform: `scale(${press * (done ? interpolate(flip, [0, 1], [1.12, 1]) : 1)})`,
        }}
      >
        {done ? "✓ متابِع" : `+ ${cta}`}
        {/* burst */}
        {done
          ? [...Array(10)].map((_, i) => {
              const a = (i / 10) * Math.PI * 2;
              const r0 = 260 + 120 * flip;
              return (
                <div
                  key={i}
                  style={{
                    position: "absolute",
                    left: "50%",
                    top: "50%",
                    width: 14,
                    height: 14,
                    marginLeft: -7,
                    marginTop: -7,
                    borderRadius: 4,
                    backgroundColor: i % 2 ? COLORS.textHighlight : COLORS.textPunchline,
                    transform: `translate(${Math.cos(a) * r0}px, ${Math.sin(a) * r0 * 0.45}px) rotate(${i * 30}deg)`,
                    opacity: 1 - flip * 0.9,
                  }}
                />
              );
            })
          : null}
      </div>
      {note ? (
        <div dir="rtl" lang="ar" style={{ fontFamily: FONTS.body, fontWeight: 600, fontSize: 40, color: COLORS.textAccentWarm, textAlign: "center" }}>
          {note}
        </div>
      ) : null}
      {/* cursor */}
      <svg
        width={90}
        height={110}
        viewBox="0 0 90 110"
        style={{
          position: "absolute",
          left: "50%",
          top: 40,
          transform: `translate(${cx}px, ${cy}px) scale(${cursorScale})`,
          opacity: interpolate(t, [tap - 16, tap - 10, tap + 20, tap + 30], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          overflow: "visible",
        }}
      >
        <path d="M 6 4 L 6 86 L 28 66 L 44 102 L 60 95 L 44 60 L 74 60 Z" fill={COLORS.textPunchline} stroke="#140207" strokeWidth={7} strokeLinejoin="round" />
      </svg>
    </div>
  );
};
