import React from "react";
import { interpolate, spring } from "remotion";
import type { EmoteKind } from "../types/timeline";
import { LENSES } from "../data/lensesManifest";
import { FONTS } from "../tokens/fonts";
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
  /** word(s) for the "speech" bubble */
  text?: string;
  /** current pose id (tears start under its lenses) */
  pose?: string;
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

export const Emote: React.FC<EmoteProps> = ({ kind, t, fps, size, text, pose }) => {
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
    case "tears": {
      const lenses = (pose && LENSES[pose]) || [[316, 394, 52], [481, 395, 52]];
      body = lenses.map(([cx, cy, r], i) => {
        const x0 = cx + (i === 0 ? -r * 0.35 : r * 0.35);
        const y0 = cy + r * 0.9;
        const flow = 40 + 120 * Math.min(1, t / 14);
        return (
          <g key={i}>
            <path
              d={`M ${x0 - 12} ${y0} Q ${x0 + (i ? 26 : -26)} ${y0 + flow * 0.5} ${x0 + (i ? 10 : -10)} ${y0 + flow} L ${x0 + (i ? 34 : -34)} ${y0 + flow} Q ${x0 + (i ? 46 : -46)} ${y0 + flow * 0.5} ${x0 + 12} ${y0} Z`}
              fill="#8FD3FF"
              stroke={INK}
              strokeWidth={5}
              opacity={0.92}
            />
            {[0, 1].map((d) => {
              const cyc = ((t + d * 9) % 18) / 18;
              return <circle key={d} cx={x0 + (i ? 22 : -22)} cy={y0 + flow + cyc * 60} r={7} fill="#8FD3FF" opacity={1 - cyc} />;
            })}
          </g>
        );
      });
      break;
    }
    case "raincloud": {
      const bob = Math.sin(t * 0.08) * 6;
      body = (
        <g transform={`translate(400 ${30 + bob}) scale(${pop})`}>
          {[...Array(7)].map((_, i) => {
            const cyc = ((t * 1.3 + i * 7) % 26) / 26;
            return <line key={i} x1={-110 + i * 36} y1={50 + cyc * 120} x2={-118 + i * 36} y2={72 + cyc * 120} stroke="#8FD3FF" strokeWidth={6} strokeLinecap="round" opacity={1 - cyc} />;
          })}
          <path d="M -150 40 C -190 40 -190 -20 -140 -16 C -140 -70 -60 -80 -40 -40 C -20 -90 70 -90 80 -30 C 140 -50 180 10 140 40 Z" fill="#B8B8C0" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        </g>
      );
      break;
    }
    case "dizzy": {
      body = [0, 1, 2, 3].map((i) => {
        const a = t * 0.12 + (i * Math.PI) / 2;
        const x = 400 + Math.cos(a) * 200;
        const y = 120 + Math.sin(a) * 50;
        return <Star key={i} x={x} y={y} r={(22 + 6 * Math.sin(a)) * pop} rot={t * 4} fill={i % 2 ? CREAM : GOLD} />;
      });
      break;
    }
    case "fire": {
      body = (
        <g opacity={pop}>
          {[-150, -75, 0, 75, 150].map((dx, i) => {
            const h = 120 + 40 * Math.sin(t * 0.45 + i * 1.7) + (i === 2 ? 50 : 0);
            const x = 400 + dx;
            const y = 150 + Math.abs(dx) * 0.35;
            const d = `M ${x - 40} ${y} Q ${x - 46} ${y - h * 0.5} ${x + 4 * Math.sin(t * 0.3 + i)} ${y - h} Q ${x + 46} ${y - h * 0.5} ${x + 40} ${y} Z`;
            const d2 = `M ${x - 20} ${y} Q ${x - 22} ${y - h * 0.3} ${x} ${y - h * 0.55} Q ${x + 22} ${y - h * 0.3} ${x + 20} ${y} Z`;
            return (
              <g key={i}>
                <path d={d} fill="#E2453C" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
                <path d={d2} fill={GOLD} />
              </g>
            );
          })}
        </g>
      );
      break;
    }
    case "thinking": {
      body = (
        <g transform={`translate(610 ${120 + wob * 4}) scale(${pop})`}>
          <circle cx={-70} cy={120} r={12} fill={CREAM} stroke={INK} strokeWidth={6} />
          <circle cx={-40} cy={80} r={20} fill={CREAM} stroke={INK} strokeWidth={6} />
          <ellipse cx={30} cy={0} rx={110} ry={70} fill={CREAM} stroke={INK} strokeWidth={8} />
          {[0, 1, 2].map((d) => (
            <circle key={d} cx={-20 + d * 50} cy={0} r={13} fill={INK} opacity={0.25 + 0.75 * Math.max(0, Math.sin(t * 0.3 - d * 0.9))} />
          ))}
        </g>
      );
      break;
    }
    case "speech": {
      const label = text ?? "!";
      const w = Math.max(160, 60 + label.length * 40);
      body = (
        <g transform={`translate(${560 + w / 2} ${110 + wob * 3}) scale(${pop})`}>
          <path d={`M ${-w / 2} -60 H ${w / 2} Q ${w / 2 + 24} -60 ${w / 2 + 24} -36 V 36 Q ${w / 2 + 24} 60 ${w / 2} 60 H ${-w / 2 + 70} L ${-w / 2 + 10} 110 L ${-w / 2 + 34} 60 H ${-w / 2} Q ${-w / 2 - 24} 60 ${-w / 2 - 24} 36 V -36 Q ${-w / 2 - 24} -60 ${-w / 2} -60 Z`} fill={CREAM} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
          <text x={0} y={4} textAnchor="middle" dominantBaseline="central" fontFamily={FONTS.display} fontWeight={700} fontSize={64} fill="#1B0309" direction="rtl">
            {label}
          </text>
        </g>
      );
      break;
    }
    case "check":
    case "cross": {
      const ok = kind === "check";
      body = (
        <g transform={`translate(630 130) rotate(${-8 + wob * 3}) scale(${pop})`}>
          <circle r={80} fill={ok ? "#4EC48E" : "#E2453C"} stroke={INK} strokeWidth={8} />
          {ok ? (
            <path d="M -38 2 L -10 32 L 42 -30" fill="none" stroke="#fff" strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" />
          ) : (
            <g stroke="#fff" strokeWidth={16} strokeLinecap="round">
              <line x1={-32} y1={-32} x2={32} y2={32} />
              <line x1={32} y1={-32} x2={-32} y2={32} />
            </g>
          )}
        </g>
      );
      break;
    }
    case "halo": {
      const glow = 0.6 + 0.4 * Math.sin(t * 0.2);
      body = (
        <g transform={`translate(400 ${70 + Math.sin(t * 0.1) * 6}) scale(${pop})`}>
          <ellipse rx={150} ry={34} fill="none" stroke={GOLD} strokeWidth={26} opacity={0.25 * glow} />
          <ellipse rx={150} ry={34} fill="none" stroke={GOLD} strokeWidth={14} />
          <ellipse rx={150} ry={34} fill="none" stroke={INK} strokeWidth={4} opacity={0.6} />
        </g>
      );
      break;
    }
    case "steam": {
      body = [210, 590].map((x, i) =>
        [0, 1, 2].map((d) => {
          const cyc = ((t + d * 8 + i * 4) % 24) / 24;
          return (
            <circle
              key={`${i}-${d}`}
              cx={x + (i ? 1 : -1) * cyc * 70}
              cy={300 - cyc * 140}
              r={14 + cyc * 26}
              fill="#F2F2F2"
              stroke={INK}
              strokeWidth={5}
              opacity={(1 - cyc) * pop}
            />
          );
        }),
      );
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
