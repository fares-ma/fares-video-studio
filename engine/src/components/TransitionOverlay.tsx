import React from "react";
import { Easing, interpolate } from "remotion";
import { COLORS } from "../tokens/theme";
import type { TransitionType } from "../types/timeline";

/**
 * Full-frame covers for the "cut under cover" transitions. `p` runs 0..1 over
 * the transition; the frame is fully covered around p = 0.5, where the camera
 * jumps to the next station.
 */
const W = 1080;
const H = 1920;

function rnd(i: number, salt: number) {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/** wobbly closed blob around (cx, cy) with radius r */
function blob(cx: number, cy: number, r: number, seed: number, wobble = 0.12) {
  const n = 28;
  const pts: string[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const rr = r * (1 + wobble * (rnd(i, seed) - 0.5) * 2 + 0.05 * Math.sin(a * 5 + seed));
    pts.push(`${(cx + Math.cos(a) * rr).toFixed(1)},${(cy + Math.sin(a) * rr).toFixed(1)}`);
  }
  return `M ${pts.join(" L ")} Z`;
}

const InkWipe: React.FC<{ p: number }> = ({ p }) => {
  const ease = Easing.inOut(Easing.cubic);
  const DIAG = Math.hypot(W, H);
  // in: blot grows from the lower-left; out: a hole opens from the centre
  const grow = ease(Math.min(1, p / 0.5));
  const open = p > 0.5 ? ease((p - 0.5) / 0.5) : 0;
  const ink = COLORS.bgVignette;
  const r = grow * DIAG * 1.05;
  const hole = open * DIAG * 0.75;
  const outer = blob(140, 1600, r, 3, 0.14);
  const inner = hole > 1 ? blob(W / 2, H * 0.45, hole, 7, 0.16) : "";
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      <path d={`${outer} ${inner}`} fill={ink} fillRule="evenodd" />
      {/* splatter dots riding the blot edge */}
      {[...Array(14)].map((_, i) => {
        const a = rnd(i, 1) * Math.PI * 2;
        const rr = (p < 0.5 ? r : hole) * (0.96 + rnd(i, 2) * 0.12);
        const cx = p < 0.5 ? 140 + Math.cos(a) * rr : W / 2 + Math.cos(a) * rr;
        const cy = p < 0.5 ? 1600 + Math.sin(a) * rr : H * 0.45 + Math.sin(a) * rr;
        const o = Math.sin(Math.PI * p);
        return <circle key={i} cx={cx} cy={cy} r={6 + rnd(i, 3) * 16} fill={i % 3 ? ink : COLORS.textHighlight} opacity={o} />;
      })}
    </svg>
  );
};

/** jagged vertical edge path for a sheet whose edge sits at x */
function tornEdge(x: number, seed: number, dir: 1 | -1) {
  const pts: string[] = [];
  const steps = 34;
  for (let i = 0; i <= steps; i++) {
    const y = (i / steps) * (H + 80) - 40;
    const jag = (rnd(i, seed) - 0.5) * 46 + (i % 2 ? 10 : -10);
    pts.push(`${(x + jag * dir).toFixed(1)},${y.toFixed(1)}`);
  }
  return pts;
}

const PaperTear: React.FC<{ p: number }> = ({ p }) => {
  const ease = Easing.inOut(Easing.cubic);
  const paper = COLORS.textPunchline;
  // sheet slides in from the right, then rips away to the left
  const inX = interpolate(ease(Math.min(1, p / 0.5)), [0, 1], [W + 80, -40]);
  const outX = p > 0.5 ? interpolate(ease((p - 0.5) / 0.5), [0, 1], [0, -W - 180]) : 0;
  const left = p <= 0.5 ? inX : outX - 40;
  const right = p <= 0.5 ? W + 200 : outX + W + 40;
  const leftEdge = tornEdge(left, 11, 1);
  const rightEdge = p > 0.5 ? tornEdge(right, 23, -1).reverse() : [`${right},${H + 40}`, `${right},-40`];
  const d = `M ${leftEdge.join(" L ")} L ${rightEdge.join(" L ")} Z`;
  const rot = p <= 0.5 ? interpolate(p, [0, 0.5], [3, 0]) : interpolate(p, [0.5, 1], [0, -4]);
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <pattern id="tear-lines" width={W} height={64} patternUnits="userSpaceOnUse">
          <line x1={0} y1={63} x2={W} y2={63} stroke="#C9B8A4" strokeWidth={2} opacity={0.6} />
        </pattern>
        <filter id="tear-shadow" x="-10%" y="-10%" width="120%" height="120%">
          <feDropShadow dx={0} dy={0} stdDeviation={18} floodColor="#0B0104" floodOpacity={0.6} />
        </filter>
      </defs>
      <g transform={`rotate(${rot} ${W / 2} ${H / 2})`} filter="url(#tear-shadow)">
        <path d={d} fill={paper} />
        <path d={d} fill="url(#tear-lines)" />
      </g>
    </svg>
  );
};

export const TransitionOverlay: React.FC<{ kind: TransitionType; p: number }> = ({ kind, p }) => {
  if (p <= 0 || p >= 1) return null;
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {kind === "inkWipe" ? <InkWipe p={p} /> : kind === "paperTear" ? <PaperTear p={p} /> : null}
    </div>
  );
};
