import React from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONTS } from "../tokens/fonts";
import { COLORS } from "../tokens/theme";

/**
 * Retention hook over the first seconds: a taped gold label that slams in at
 * frame 0 so a scrolling viewer gets the "why watch" before the greeting.
 */
export const HookBanner: React.FC<{ text: string; highlight?: string; untilSec: number }> = ({
  text,
  highlight,
  untilSec,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const end = Math.round(untilSec * fps);
  if (frame > end + 12) return null;
  const inS = spring({ frame, fps, config: { damping: 11, stiffness: 200, mass: 0.7 } });
  const out = interpolate(frame, [end, end + 12], [0, 1], {
    easing: Easing.in(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const pulse = 1 + 0.03 * Math.sin(frame * 0.35) * (1 - out);
  const parts = highlight && text.includes(highlight) ? text.split(highlight) : [text];

  return (
    <div
      style={{
        position: "absolute",
        top: 150,
        left: 0,
        right: 0,
        display: "flex",
        justifyContent: "center",
        transform: `translateY(${interpolate(inS, [0, 1], [-260, 0]) - out * 300}px) rotate(${interpolate(inS, [0, 1], [-8, -2])}deg) scale(${pulse})`,
        opacity: 1 - out,
        pointerEvents: "none",
      }}
    >
      <div
        dir="rtl"
        lang="ar"
        style={{
          position: "relative",
          backgroundColor: COLORS.textPunchline,
          color: "#1B0309",
          fontFamily: FONTS.display,
          fontWeight: FONTS.displayWeight,
          fontSize: 62,
          lineHeight: 1.25,
          padding: "22px 44px",
          borderRadius: 14,
          boxShadow: "0 10px 0 #140207, 0 22px 40px rgba(10,1,4,0.6)",
          whiteSpace: "nowrap",
        }}
      >
        {/* tape */}
        <div style={{ position: "absolute", top: -18, right: 40, width: 110, height: 34, backgroundColor: "rgba(242,169,59,0.75)", transform: "rotate(6deg)", borderRadius: 3 }} />
        {parts.length === 2 ? (
          <>
            {parts[0]}
            <span style={{ color: COLORS.textHighlightDark }}>{highlight}</span>
            {parts[1]}
          </>
        ) : (
          text
        )}
      </div>
    </div>
  );
};
