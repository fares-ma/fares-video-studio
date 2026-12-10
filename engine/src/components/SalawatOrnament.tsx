import React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { FONTS } from "../tokens/fonts";
import { COLORS } from "../tokens/theme";

/**
 * A calm, reverent beat behind "صلّ على النبي": a slowly turning golden
 * eight-point rosette (khatam), soft light rays, sparks drifting upwards, and
 * "صلّى الله عليه وسلّم" written in calligraphy once the line has been said.
 */
interface SalawatOrnamentProps {
  sceneStartFrame: number;
  /** when the calligraphy line is revealed, seconds from scene start */
  revealSec: number;
  cx?: number;
  cy?: number;
}

const GOLD = COLORS.textHighlight;
const CREAM = COLORS.textPunchline;

function starPath(r: number, rot: number) {
  // two squares at 45 deg = 8-point star (khatam)
  const pts = (offset: number) =>
    [0, 1, 2, 3].map((i) => {
      const a = ((i * 90 + offset + rot) * Math.PI) / 180;
      return `${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`;
    });
  return `M ${pts(0).join(" L ")} Z M ${pts(45).join(" L ")} Z`;
}

function rnd(i: number, salt: number) {
  const x = Math.sin(i * 91.7 + salt * 47.3) * 9631.13;
  return x - Math.floor(x);
}

export const SalawatOrnament: React.FC<SalawatOrnamentProps> = ({
  sceneStartFrame,
  revealSec,
  cx = 540,
  cy = 760,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame - sceneStartFrame;
  const appear = interpolate(t, [0, 24], [0, 1], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const rot = t * 0.18;
  const breathe = 1 + 0.025 * Math.sin(t * 0.07);
  const revealF = Math.round(revealSec * fps);
  const write = interpolate(t, [revealF, revealF + 36], [0, 1], {
    easing: Easing.inOut(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const glow = interpolate(t, [revealF, revealF + 20], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <defs>
          <radialGradient id="salawat-halo">
            <stop offset="0%" stopColor={GOLD} stopOpacity={0.32} />
            <stop offset="55%" stopColor={GOLD} stopOpacity={0.08} />
            <stop offset="100%" stopColor={GOLD} stopOpacity={0} />
          </radialGradient>
          <linearGradient id="salawat-ray" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={CREAM} stopOpacity={0.16} />
            <stop offset="100%" stopColor={CREAM} stopOpacity={0} />
          </linearGradient>
        </defs>
        <g transform={`translate(${cx} ${cy})`} opacity={appear}>
          <circle r={620} fill="url(#salawat-halo)" opacity={0.7 + 0.3 * glow} />
          {/* light rays */}
          <g transform={`rotate(${-rot * 0.6})`}>
            {[...Array(12)].map((_, i) => (
              <path key={i} d="M -26 0 L 26 0 L 70 -900 L -70 -900 Z" fill="url(#salawat-ray)" transform={`rotate(${i * 30})`} />
            ))}
          </g>
          {/* rosette */}
          <g transform={`scale(${breathe * interpolate(appear, [0, 1], [0.7, 1])}) rotate(${rot})`}>
            <path d={starPath(400, 0)} fill="none" stroke={GOLD} strokeOpacity={0.5} strokeWidth={5} />
            <path d={starPath(330, 22.5)} fill="none" stroke={CREAM} strokeOpacity={0.22} strokeWidth={3} />
            <circle r={400} fill="none" stroke={GOLD} strokeOpacity={0.28} strokeWidth={3} strokeDasharray="6 18" />
            <circle r={300} fill="none" stroke={GOLD} strokeOpacity={0.35} strokeWidth={4} />
            <path d={starPath(230, 0)} fill={GOLD} fillOpacity={0.06} stroke={GOLD} strokeOpacity={0.55} strokeWidth={4} />
            {[...Array(16)].map((_, i) => {
              const a = (i * 22.5 * Math.PI) / 180;
              return <circle key={i} cx={Math.cos(a) * 455} cy={Math.sin(a) * 455} r={i % 2 ? 6 : 10} fill={i % 2 ? CREAM : GOLD} opacity={0.55} />;
            })}
          </g>
        </g>
        {/* sparks drifting up */}
        {[...Array(26)].map((_, i) => {
          const speed = 1.1 + rnd(i, 1) * 1.6;
          const life = 1920 / speed;
          const phase = rnd(i, 2) * life;
          const p = ((t + phase) % life) / life;
          const x = 80 + rnd(i, 3) * 920 + Math.sin(t * 0.03 + i) * 24;
          const y = 1750 - p * 1700;
          const o = interpolate(p, [0, 0.15, 0.85, 1], [0, 1, 1, 0]) * appear * 0.8;
          return <circle key={i} cx={x} cy={y} r={3 + rnd(i, 4) * 5} fill={i % 3 ? GOLD : CREAM} opacity={o} />;
        })}
      </svg>

      {/* calligraphy line, written right-to-left */}
      <div
        dir="rtl"
        lang="ar"
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: cy - 80,
          textAlign: "center",
          fontFamily: FONTS.calligraphy,
          fontWeight: 700,
          fontSize: 112,
          lineHeight: 1.3,
          color: GOLD,
          textShadow: `0 0 ${30 * glow}px rgba(242,169,59,0.55), 0 6px 0 #140207`,
          clipPath: `inset(-40px 0 -40px ${(1 - write) * 100}%)`,
          opacity: write > 0 ? 1 : 0,
        }}
      >
        صلّى الله عليه وسلّم
      </div>
    </div>
  );
};
