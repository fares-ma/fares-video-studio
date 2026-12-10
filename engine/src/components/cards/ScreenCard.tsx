import React from "react";
import { Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { FONTS } from "../../tokens/fonts";
import { COLORS } from "../../tokens/theme";

/**
 * A screenshot in a browser or phone frame. A cursor glides to the point of
 * interest, clicks (ripple), and the view zooms into that spot.
 * Put screenshots in 3-assets/images/screens/ and pass "images/screens/x.png".
 */
export const ScreenCard: React.FC<{
  frame: "browser" | "phone";
  src: string;
  url?: string;
  focus?: { x: number; y: number; zoom?: number; atSec?: number };
  sceneStartFrame: number;
}> = ({ frame: kind, src, url, focus, sceneStartFrame }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame - sceneStartFrame;
  const phone = kind === "phone";
  const W = phone ? 470 : 880;
  const H = phone ? 900 : 560;
  const clickF = Math.round((focus?.atSec ?? 1.2) * fps);

  const move = spring({ frame: t - (clickF - 20), fps, config: { damping: 18, stiffness: 90 } });
  const fx = focus ? focus.x * W : W / 2;
  const fy = focus ? focus.y * H : H / 2;
  const cx = interpolate(move, [0, 1], [W * 0.92, fx]);
  const cy = interpolate(move, [0, 1], [H * 0.95, fy]);
  const click = t >= clickF && t < clickF + 4;
  const ripple = interpolate(t - clickF, [0, 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const zoom = focus
    ? interpolate(t - clickF - 6, [0, 22], [1, focus.zoom ?? 1.8], {
        easing: Easing.inOut(Easing.cubic),
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 1;

  return (
    <div
      style={{
        width: W + (phone ? 28 : 0),
        borderRadius: phone ? 64 : 22,
        backgroundColor: phone ? "#0E0C0E" : COLORS.bgCardDark,
        padding: phone ? 14 : 0,
        border: `1.5px solid ${COLORS.bgCardBorder}`,
        boxShadow: "0 28px 60px rgba(10,1,4,0.75)",
        overflow: "hidden",
      }}
    >
      {!phone ? (
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "14px 18px", backgroundColor: "#141114" }}>
          {["#E05A5A", COLORS.textHighlight, "#4EC48E"].map((c) => (
            <span key={c} style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: c }} />
          ))}
          <div
            style={{
              marginLeft: 12,
              flex: 1,
              padding: "6px 16px",
              borderRadius: 999,
              backgroundColor: "#262126",
              color: COLORS.textSecondary,
              fontFamily: FONTS.mono,
              fontSize: 22,
              direction: "ltr",
            }}
          >
            {url ?? "https://"}
          </div>
        </div>
      ) : null}
      <div style={{ position: "relative", width: W, height: H, overflow: "hidden", borderRadius: phone ? 50 : 0, backgroundColor: "#fff" }}>
        <div style={{ position: "absolute", inset: 0, transform: `scale(${zoom})`, transformOrigin: `${fx}px ${fy}px` }}>
          <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 0%" }} />
          {/* click ripple */}
          {t >= clickF ? (
            <div
              style={{
                position: "absolute",
                left: fx - 60 * ripple,
                top: fy - 60 * ripple,
                width: 120 * ripple,
                height: 120 * ripple,
                borderRadius: "50%",
                border: `5px solid ${COLORS.textHighlight}`,
                opacity: 1 - ripple,
              }}
            />
          ) : null}
        </div>
        {phone ? <div style={{ position: "absolute", top: 12, left: "50%", width: 120, height: 30, marginLeft: -60, borderRadius: 15, backgroundColor: "#0E0C0E" }} /> : null}
        {/* cursor (stays at its spot while the view zooms) */}
        {focus ? (
          <svg
            width={56}
            height={70}
            viewBox="0 0 90 110"
            style={{
              position: "absolute",
              left: cx,
              top: cy,
              transform: `scale(${click ? 0.85 : 1})`,
              opacity: interpolate(t, [clickF - 22, clickF - 16, clickF + 26, clickF + 34], [0, 1, 1, 0], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
            }}
          >
            <path d="M 6 4 L 6 86 L 28 66 L 44 102 L 60 95 L 44 60 L 74 60 Z" fill="#fff" stroke="#140207" strokeWidth={7} strokeLinejoin="round" />
          </svg>
        ) : null}
      </div>
    </div>
  );
};
