import React from "react";
import { LENSES } from "../data/lensesManifest";
import { COLORS } from "../tokens/theme";
import type { EyeKind } from "../types/timeline";

/**
 * Cartoon eyes drawn INSIDE the glasses lenses of the current pose (positions
 * from scripts/detect-lenses.py), so any front-facing pose gets extra
 * expressions: dizzy spirals, star eyes, X eyes, teary eyes...
 * The lens interior is first painted over with the skin tone, then the new eye.
 */
const INK = "#141014";
const SKIN = "#FBFAF8";
const GOLD = COLORS.textHighlight;

function spiral(r: number, turns: number, rot: number) {
  const pts: string[] = [];
  const n = 60;
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * turns * Math.PI * 2 + rot;
    const rr = (i / n) * r;
    pts.push(`${(Math.cos(a) * rr).toFixed(1)},${(Math.sin(a) * rr).toFixed(1)}`);
  }
  return `M ${pts.join(" L ")}`;
}

function star(r: number) {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.45 : r;
    pts.push(`${(Math.cos(a) * rr).toFixed(1)},${(Math.sin(a) * rr).toFixed(1)}`);
  }
  return `M ${pts.join(" L ")} Z`;
}

const Eye: React.FC<{ kind: EyeKind; r: number; t: number; side: -1 | 1 }> = ({ kind, r, t, side }) => {
  const s = r * 0.62;
  switch (kind) {
    case "spiral":
      return <path d={spiral(s, 2.6, t * 0.35 * side)} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />;
    case "stars": {
      const pulse = 1 + 0.12 * Math.sin(t * 0.4);
      return <path d={star(s * 0.95 * pulse)} fill={GOLD} stroke={INK} strokeWidth={5} strokeLinejoin="round" transform={`rotate(${t * 2})`} />;
    }
    case "x":
      return (
        <g stroke={INK} strokeWidth={9} strokeLinecap="round">
          <line x1={-s * 0.6} y1={-s * 0.6} x2={s * 0.6} y2={s * 0.6} />
          <line x1={s * 0.6} y1={-s * 0.6} x2={-s * 0.6} y2={s * 0.6} />
        </g>
      );
    case "hearts": {
      const k = (s / 30) * (1 + 0.1 * Math.sin(t * 0.5));
      return (
        <path
          transform={`scale(${k})`}
          d="M 0 18 C -26 -2 -30 -22 -14 -30 C -6 -34 0 -28 0 -22 C 0 -28 6 -34 14 -30 C 30 -22 26 -2 0 18 Z"
          fill="#E2453C"
          stroke={INK}
          strokeWidth={5 / k}
        />
      );
    }
    case "tiny":
      return <circle r={s * 0.16} fill={INK} />;
    case "side":
      return (
        <g transform={`translate(${s * 0.38 * side} 0)`}>
          <circle r={s * 0.42} fill={INK} />
          <circle cx={-s * 0.12} cy={-s * 0.14} r={s * 0.12} fill="#fff" />
        </g>
      );
    case "sparkle":
    case "teary": {
      const wob = kind === "teary" ? 1.5 * Math.sin(t * 0.3) : 0;
      return (
        <g>
          <ellipse rx={s * 0.62} ry={s * 0.72} fill={INK} />
          <circle cx={-s * 0.22 + wob} cy={-s * 0.28} r={s * 0.22} fill="#fff" />
          <circle cx={s * 0.2} cy={s * 0.22} r={s * 0.1} fill="#fff" />
          {kind === "teary" ? (
            <path
              d={`M ${-s * 0.6} ${s * 0.55} Q 0 ${s * 0.95} ${s * 0.6} ${s * 0.55}`}
              fill="none"
              stroke="#8FD3FF"
              strokeWidth={7}
              strokeLinecap="round"
              opacity={0.85}
            />
          ) : (
            <path d={star(s * 0.22)} transform={`translate(${s * 0.34} ${-s * 0.42}) rotate(${t * 3})`} fill="#fff" />
          )}
        </g>
      );
    }
  }
  return null;
};

export const EyeOverlay: React.FC<{ pose: string; kind: EyeKind; t: number; size: number }> = ({ pose, kind, t, size }) => {
  const lenses = LENSES[pose];
  if (!lenses) return null;
  return (
    <svg viewBox="0 0 800 800" width={size} height={size} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
      {lenses.map(([cx, cy, r], i) => (
        <g key={i} transform={`translate(${cx} ${cy})`}>
          <circle r={r * 0.86} fill={SKIN} />
          <Eye kind={kind} r={r} t={t} side={i === 0 ? -1 : 1} />
        </g>
      ))}
    </svg>
  );
};
