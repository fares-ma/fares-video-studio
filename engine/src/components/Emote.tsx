import React from "react";
import { interpolate, spring } from "remotion";
import type { EmoteKind } from "../types/timeline";
import { COLORS } from "../tokens/theme";

/**
 * Cartoon emotes drawn around the mascot head, in the shared 800x800 pose canvas
 * (crown at x=400 y=140, head ~330 wide, eyes ~y 300, cheeks ~y 380).
 * Hand-drawn look: thick ink outline, cream / gold fills like the doodles.
 */
const INK = "#141014";
const GOLD = COLORS.textHighlight;
const CREAM = COLORS.textPunchline;
const BLUSH = "#E8707F";

interface EmoteProps {
  kind: EmoteKind;
  /** frames since the emote started */
  t: number;
  fps: number;
  size: number;
}

const stroke = { stroke: INK, strokeWidth: 9, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

function Star({ x, y, r, rot = 0, fill = GOLD }: { x: number; y: number; r: number; rot?: number; fill?: string }) {
  const k = r * 0.28;
  const d = `M ${x} ${y - r} Q ${x + k} ${y - k} ${x + r} ${y} Q ${x + k} ${y + k} ${x} ${y + r} Q ${x - k} ${y + k} ${x - r} ${y} Q ${x - k} ${y - k} ${x} ${y - r} Z`;
  return <path d={d} fill={fill} {...stroke} strokeWidth={7} transform={`rotate(${rot} ${x} ${y})`} />;
}

function Heart({ x, y, s, fill = GOLD }: { x: number; y: number; s: number; fill?: string }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${s})`}
      d="M 0 18 C -26 -2 -30 -22 -14 -30 C -6 -34 0 -28 0 -22 C 0 -28 6 -34 14 -30 C 30 -22 26 -2 0 18 Z"
      fill={fill}
      {...stroke}
      strokeWidth={7 / s}
    />
  );
}

export const Emote: React.FC<EmoteProps> = ({ kind, t, fps, size }) => {
  const pop = spring({ frame: t, fps, config: { damping: 10, stiffness: 220, mass: 0.6 } });
  const sec = t / fps;
  const wob = Math.sin(t * 0.25);
  let body: React.ReactNode = null;

  switch (kind) {
    case "sweat": {
      const slide = interpolate(sec % 1.6, [0, 1.6], [0, 46]);
      const fade = interpolate(sec % 1.6, [0, 0.2, 1.3, 1.6], [0, 1, 1, 0]);
      body = (
        <g opacity={fade} transform={`translate(0 ${slide})`}>
          <path d="M 585 165 C 610 205 618 228 600 244 C 584 258 560 248 562 226 C 563 210 575 192 585 165 Z" fill="#CFE6F5" {...stroke} strokeWidth={7} />
          <path d="M 576 222 C 574 232 580 238 586 238" fill="none" stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" />
        </g>
      );
      break;
    }
    case "anger": {
      const s = 1 + 0.12 * Math.max(0, Math.sin(t * 0.5));
      body = (
        <g transform={`translate(590 170) scale(${pop * s})`}>
          {[0, 90, 180, 270].map((a) => (
            <path key={a} d="M 10 -38 Q 6 -10 38 -10" fill="none" stroke="#E2453C" strokeWidth={12} strokeLinecap="round" transform={`rotate(${a})`} />
          ))}
        </g>
      );
      break;
    }
    case "sparkles": {
      const pts: [number, number, number, number][] = [
        [180, 190, 34, 0],
        [640, 150, 44, 1.3],
        [665, 420, 28, 2.4],
        [150, 430, 24, 3.1],
      ];
      body = pts.map(([x, y, r, ph], i) => {
        const tw = 0.55 + 0.45 * Math.sin(t * 0.22 + ph * 2);
        return <Star key={i} x={x} y={y} r={r * pop * tw} rot={t * 2 + i * 20} fill={i % 2 ? CREAM : GOLD} />;
      });
      break;
    }
    case "question": {
      body = (
        <g transform={`translate(620 ${150 + wob * 8}) rotate(${12 + wob * 6}) scale(${pop})`}>
          <text x={0} y={0} textAnchor="middle" dominantBaseline="central" fontFamily="'Readex Pro', sans-serif" fontWeight={700} fontSize={170} fill={CREAM} stroke={INK} strokeWidth={10} paintOrder="stroke">
            ?
          </text>
        </g>
      );
      break;
    }
    case "exclaim": {
      body = (
        <g transform={`translate(615 135) rotate(${10 + wob * 3}) scale(${pop * (1 + 0.06 * Math.max(0, Math.sin(t * 0.6)))})`}>
          <text x={0} y={0} textAnchor="middle" dominantBaseline="central" fontFamily="'Readex Pro', sans-serif" fontWeight={700} fontSize={190} fill={GOLD} stroke={INK} strokeWidth={10} paintOrder="stroke">
            !
          </text>
          {[-50, -20, 10].map((a, i) => (
            <line key={i} x1={0} y1={-120} x2={0} y2={-150} stroke={GOLD} strokeWidth={9} strokeLinecap="round" transform={`rotate(${a + 20})`} opacity={pop} />
          ))}
        </g>
      );
      break;
    }
    case "blush": {
      // soft natural flush on the cheeks: below the lenses, above the beard
      // (canvas: lens bottom ~y 443, beard edge ~y 478), blurred, no outlines
      const o = interpolate(t, [0, 10], [0, 1], { extrapolateRight: "clamp" });
      body = (
        <g opacity={o * 0.5}>
          <defs>
            <filter id="blush-soft" x="-50%" y="-80%" width="200%" height="260%">
              <feGaussianBlur stdDeviation={7} />
            </filter>
          </defs>
          {[302, 498].map((x) => (
            <ellipse key={x} cx={x} cy={462} rx={30} ry={11} fill={BLUSH} filter="url(#blush-soft)" />
          ))}
        </g>
      );
      break;
    }
    case "idea": {
      const glow = 0.5 + 0.5 * Math.sin(t * 0.35);
      body = (
        <g transform={`translate(640 ${110 + wob * 5}) rotate(14) scale(${pop * 0.9})`}>
          {[...Array(7)].map((_, i) => {
            const a = -150 + i * 20;
            return (
              <line key={i} x1={0} y1={-70} x2={0} y2={-98 - 10 * glow} stroke={GOLD} strokeWidth={9} strokeLinecap="round" transform={`rotate(${a + 90})`} />
            );
          })}
          <path d="M -40 -10 C -62 -40 -50 -92 0 -94 C 50 -92 62 -40 40 -10 C 30 2 26 12 26 24 L -26 24 C -26 12 -30 2 -40 -10 Z" fill={GOLD} {...stroke} />
          <rect x={-24} y={26} width={48} height={22} rx={6} fill={CREAM} {...stroke} strokeWidth={7} />
          <path d="M -14 -6 L -4 -36 L 6 -10 L 14 -38" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      );
      break;
    }
    case "hearts": {
      body = [0, 1, 2].map((i) => {
        const cyc = ((sec + i * 0.55) % 1.65) / 1.65;
        const y = 260 - cyc * 230;
        const x = 600 + i * 34 + Math.sin(cyc * 6 + i) * 22;
        const o = interpolate(cyc, [0, 0.15, 0.75, 1], [0, 1, 1, 0]);
        return (
          <g key={i} opacity={o * pop}>
            <Heart x={x} y={y} s={0.9 + 0.35 * (i % 2)} fill={i === 1 ? CREAM : GOLD} />
          </g>
        );
      });
      break;
    }
    case "shock": {
      const len = 40 + 30 * pop;
      body = [...Array(10)].map((_, i) => {
        const a = (-170 + i * (160 / 9)) * (Math.PI / 180);
        const r0 = 250 + 8 * Math.sin(t * 0.9 + i);
        const cx = 400;
        const cy = 330;
        return (
          <line
            key={i}
            x1={cx + Math.cos(a) * r0}
            y1={cy + Math.sin(a) * r0}
            x2={cx + Math.cos(a) * (r0 + len)}
            y2={cy + Math.sin(a) * (r0 + len)}
            stroke={i % 2 ? CREAM : GOLD}
            strokeWidth={10}
            strokeLinecap="round"
          />
        );
      });
      break;
    }
    case "zzz": {
      body = [0, 1, 2].map((i) => {
        const cyc = ((sec + i * 0.6) % 1.8) / 1.8;
        const o = interpolate(cyc, [0, 0.2, 0.8, 1], [0, 1, 1, 0]);
        return (
          <text key={i} x={590 + cyc * 70} y={200 - cyc * 150} fontFamily="'Readex Pro', sans-serif" fontWeight={700} fontSize={70 + i * 16} fill={CREAM} stroke={INK} strokeWidth={8} paintOrder="stroke" opacity={o}>
            z
          </text>
        );
      });
      break;
    }
    case "music": {
      body = [0, 1].map((i) => {
        const cyc = ((sec + i * 0.8) % 1.6) / 1.6;
        const o = interpolate(cyc, [0, 0.2, 0.8, 1], [0, 1, 1, 0]);
        const x = 600 + i * 60 + Math.sin(cyc * 7) * 16;
        const y = 240 - cyc * 180;
        return (
          <g key={i} opacity={o} transform={`translate(${x} ${y}) rotate(${-10 + i * 18})`}>
            <path d="M 0 0 L 0 -70 L 40 -84 L 40 -16" fill="none" {...stroke} strokeWidth={8} />
            <ellipse cx={-12} cy={2} rx={17} ry={12} fill={i ? GOLD : CREAM} {...stroke} strokeWidth={7} />
            <ellipse cx={28} cy={-14} rx={17} ry={12} fill={i ? CREAM : GOLD} {...stroke} strokeWidth={7} />
          </g>
        );
      });
      break;
    }
  }

  return (
    <svg
      viewBox="0 0 800 800"
      width={size}
      height={size}
      style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none" }}
    >
      {body}
    </svg>
  );
};
