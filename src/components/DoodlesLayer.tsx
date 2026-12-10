import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { COLORS } from "../tokens/theme";
import type { DoodleKind, DoodleSpec } from "../types/timeline";

interface DoodlesLayerProps {
  doodles: DoodleSpec[];
  sceneStartFrame: number;
}

const PATH_DATA: Record<
  DoodleKind,
  { viewBox: string; paths: { d: string; len: number; fill?: boolean }[] }
> = {
  arrow: {
    viewBox: "0 0 140 140",
    paths: [
      { d: "M18 18 C 72 20, 108 56, 102 114", len: 165 },
      { d: "M76 94 L 102 118 L 124 88", len: 76 },
    ],
  },
  circle: {
    viewBox: "0 0 220 120",
    paths: [
      {
        d: "M34 62 C 26 24, 186 14, 198 56 C 208 96, 38 108, 22 68 C 16 48, 52 28, 92 24",
        len: 480,
      },
    ],
  },
  sparkle: {
    viewBox: "0 0 90 90",
    paths: [
      { d: "M45 8 Q 45 45 82 45 Q 45 45 45 82 Q 45 45 8 45 Q 45 45 45 8 Z", len: 240 },
    ],
  },
  grid: {
    viewBox: "0 0 120 120",
    paths: [
      { d: "M38 14 L 26 106", len: 95 },
      { d: "M84 14 L 72 106", len: 95 },
      { d: "M14 42 L 106 34", len: 95 },
      { d: "M14 82 L 106 74", len: 95 },
    ],
  },
  question: {
    viewBox: "0 0 90 120",
    paths: [
      { d: "M24 34 C 24 12, 68 12, 68 34 C 68 52, 44 54, 44 74", len: 140 },
      { d: "M44 96 L 44 102", len: 10 },
    ],
  },
  underline: {
    viewBox: "0 0 260 40",
    paths: [
      { d: "M10 24 Q 130 8 250 22", len: 245 },
      { d: "M42 32 Q 140 20 228 29", len: 190 },
    ],
  },
  heart: {
    viewBox: "0 0 120 110",
    paths: [{ d: "M60 98 C 18 70, 6 44, 20 24 C 34 6, 56 14, 60 32 C 64 14, 86 6, 100 24 C 114 44, 102 70, 60 98 Z", len: 330 }],
  },
  dashArrow: {
    viewBox: "0 0 160 160",
    paths: [
      { d: "M20 20 C 80 10, 130 50, 128 122", len: 190 },
      { d: "M104 104 L 128 128 L 148 98", len: 70 },
    ],
  },
  burst: {
    viewBox: "0 0 120 120",
    paths: [
      { d: "M60 12 L 60 32", len: 22 },
      { d: "M96 24 L 82 38", len: 22 },
      { d: "M108 60 L 88 60", len: 22 },
      { d: "M24 24 L 38 38", len: 22 },
      { d: "M12 60 L 32 60", len: 22 },
    ],
  },
};

export const DoodlesLayer: React.FC<DoodlesLayerProps> = ({
  doodles,
  sceneStartFrame,
}) => {
  const frame = useCurrentFrame();
  const localFrame = Math.max(0, frame - sceneStartFrame);

  if (doodles.length === 0) return null;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
      }}
    >
      {doodles.map((doodle, idx) => {
        const def = PATH_DATA[doodle.kind];
        const delay = doodle.delayFrames ?? 6 + idx * 5;
        const drawProgress = interpolate(localFrame - delay, [0, 18], [0, 1], {
          easing: Easing.out(Easing.cubic),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const opacity = interpolate(localFrame - delay, [0, 4], [0, 0.92], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });

        const strokeColor =
          doodle.color === "gold" ? COLORS.textHighlight : COLORS.textPunchline;
        const scale = doodle.scale ?? 1;
        const wobble = Math.sin((localFrame + idx * 14) * 0.06) * 2.5;

        return (
          <svg
            key={`${doodle.kind}-${idx}`}
            viewBox={def.viewBox}
            width={135 * scale}
            height={135 * scale}
            style={{
              position: "absolute",
              left: doodle.x,
              top: doodle.y,
              opacity,
              transform: `translate(-50%, -50%) rotate(${
                (doodle.rotationDeg ?? 0) + wobble
              }deg)`,
              overflow: "visible",
              filter: "drop-shadow(0 4px 10px rgba(15, 2, 6, 0.55))",
            }}
          >
            {def.paths.map((p, pIdx) => {
              const offset = p.len * (1 - drawProgress);
              return (
                <path
                  key={pIdx}
                  d={p.d}
                  fill="none"
                  stroke={strokeColor}
                  strokeWidth={7}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeDasharray={p.len}
                  strokeDashoffset={offset}
                />
              );
            })}
          </svg>
        );
      })}
    </div>
  );
};
