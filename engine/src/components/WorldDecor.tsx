import React, { useMemo } from "react";
import { useCurrentFrame } from "remotion";
import type { Station } from "../engine/camera";
import { COLORS } from "../tokens/theme";

/**
 * Faint hand-drawn marks scattered over the infinite canvas between stations.
 * They are what makes a camera pan read as travelling across one big board
 * (the content of a single beat is too sparse to carry the motion alone).
 */
const SHAPES = ["plus", "dot", "ring", "spark", "dash"] as const;

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface Mark {
  x: number;
  y: number;
  shape: (typeof SHAPES)[number];
  size: number;
  rot: number;
  gold: boolean;
  phase: number;
}

export const WorldDecor: React.FC<{ stations: Station[]; cameraX: number; cameraY: number }> = ({
  stations,
  cameraX,
  cameraY,
}) => {
  const frame = useCurrentFrame();
  const marks = useMemo(() => {
    const r = rng(1209);
    const out: Mark[] = [];
    const xs = stations.map((s) => s.x);
    const ys = stations.map((s) => s.y);
    const x0 = Math.min(...xs) - 1400;
    const x1 = Math.max(...xs) + 2400;
    const y0 = Math.min(...ys) - 2200;
    const y1 = Math.max(...ys) + 3800;
    // jittered grid: ~one mark per 420x420 cell
    for (let gx = x0; gx < x1; gx += 420) {
      for (let gy = y0; gy < y1; gy += 420) {
        if (r() < 0.45) continue;
        out.push({
          x: gx + r() * 420,
          y: gy + r() * 420,
          shape: SHAPES[Math.floor(r() * SHAPES.length)],
          size: 14 + r() * 26,
          rot: r() * 360,
          gold: r() < 0.22,
          phase: r() * 6.28,
        });
      }
    }
    return out;
  }, [stations]);

  return (
    <svg
      style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none" }}
      width={1}
      height={1}
    >
      {marks
        .filter((m) => Math.abs(m.x - cameraX - 540) < 1900 && Math.abs(m.y - cameraY - 960) < 2600)
        .map((m, i) => {
          const c = m.gold ? COLORS.textHighlight : COLORS.textPunchline;
          const o = (m.gold ? 0.3 : 0.16) + 0.05 * Math.sin(frame * 0.05 + m.phase);
          const s = m.size;
          const tr = `translate(${m.x} ${m.y}) rotate(${m.rot + Math.sin(frame * 0.02 + m.phase) * 8})`;
          const common = { stroke: c, strokeWidth: 4, strokeLinecap: "round" as const, fill: "none", opacity: o };
          if (m.shape === "plus")
            return <path key={i} transform={tr} d={`M${-s / 2} 0 H${s / 2} M0 ${-s / 2} V${s / 2}`} {...common} />;
          if (m.shape === "dot") return <circle key={i} transform={tr} r={s / 6} fill={c} opacity={o} />;
          if (m.shape === "ring") return <circle key={i} transform={tr} r={s / 3} {...common} />;
          if (m.shape === "dash") return <path key={i} transform={tr} d={`M${-s / 2} 0 H${s / 2}`} {...common} />;
          return (
            <path
              key={i}
              transform={tr}
              d={`M0 ${-s / 2} Q0 0 ${s / 2} 0 Q0 0 0 ${s / 2} Q0 0 ${-s / 2} 0 Q0 0 0 ${-s / 2} Z`}
              {...common}
            />
          );
        })}
    </svg>
  );
};
