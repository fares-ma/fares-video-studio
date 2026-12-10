import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { FONTS } from "../tokens/fonts";
import { COLORS } from "../tokens/theme";
import type { ScatterItem } from "../types/timeline";

/**
 * "Messy pile -> neat grid": photos / sticky notes are tossed onto the board one
 * by one (each lands when it is spoken), overlapping at random angles, then all
 * of them snap into a tidy grid at the same moment.
 */
interface ScatterBoardProps {
  title?: string;
  items: ScatterItem[];
  itemsAtSec?: number[];
  snapAtSec: number;
  columns?: number;
  sceneStartFrame: number;
}

const BOARD_W = 900;
const GAP = 26;

// deterministic pseudo-random in [-1, 1]
function rnd(i: number, salt: number) {
  const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return (x - Math.floor(x)) * 2 - 1;
}

const Tile: React.FC<{ item: ScatterItem; w: number; h: number }> = ({ item, w, h }) => {
  const isPhoto = Boolean(item.src);
  const tone = item.tone ?? (isPhoto ? "cream" : "gold");
  const paper = tone === "gold" ? COLORS.textHighlight : tone === "dark" ? COLORS.bgCardDark : COLORS.textPunchline;
  const ink = tone === "dark" ? COLORS.textPunchline : "#1B0309";
  return (
    <div
      style={{
        width: w,
        height: h,
        backgroundColor: paper,
        borderRadius: isPhoto ? 10 : 8,
        padding: isPhoto ? "14px 14px 0" : 18,
        boxSizing: "border-box",
        boxShadow: "0 18px 30px rgba(10,1,4,0.55), 0 3px 0 rgba(0,0,0,0.25)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: isPhoto ? "flex-start" : "center",
        position: "relative",
      }}
    >
      {/* tape strip */}
      <div
        style={{
          position: "absolute",
          top: -14,
          left: "50%",
          width: 92,
          height: 30,
          marginLeft: -46,
          backgroundColor: "rgba(242,230,216,0.55)",
          transform: "rotate(-3deg)",
          borderRadius: 3,
        }}
      />
      {isPhoto ? (
        <div
          style={{
            width: w - 28,
            height: h - 28 - 60,
            backgroundColor: COLORS.bgPrimary,
            borderRadius: 6,
            overflow: "hidden",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Img src={staticFile(item.src!)} style={{ width: "112%", height: "112%", objectFit: "cover", objectPosition: "50% 20%" }} />
        </div>
      ) : null}
      {item.glyph ? (
        <div
          dir="auto"
          style={{
            fontFamily: FONTS.mono,
            fontWeight: 700,
            fontSize: 64,
            lineHeight: 1,
            color: ink,
            marginBottom: item.label ? 10 : 0,
          }}
        >
          {item.glyph}
        </div>
      ) : null}
      {item.label ? (
        <div
          dir="auto"
          style={{
            fontFamily: isPhoto ? FONTS.display : FONTS.body,
            fontWeight: 700,
            fontSize: isPhoto ? 30 : 36,
            color: ink,
            textAlign: "center",
            lineHeight: 1.15,
            height: isPhoto ? 60 : undefined,
            display: "flex",
            alignItems: "center",
            unicodeBidi: "plaintext",
          }}
        >
          {item.label}
        </div>
      ) : null}
    </div>
  );
};

export const ScatterBoard: React.FC<ScatterBoardProps> = ({
  title,
  items,
  itemsAtSec,
  snapAtSec,
  columns,
  sceneStartFrame,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = frame - sceneStartFrame;
  const hasPhotos = items.some((it) => it.src);
  const cols = columns ?? (items.length <= 4 ? 2 : 3);
  const rows = Math.ceil(items.length / cols);
  const w = Math.floor((BOARD_W - GAP * (cols - 1)) / cols) - (hasPhotos ? 0 : 10);
  const h = hasPhotos ? Math.round(w * 1.18) : Math.round(w * 0.62);
  const boardH = rows * h + (rows - 1) * GAP;
  const snapF = Math.round(snapAtSec * fps);

  return (
    <div style={{ width: BOARD_W, display: "flex", flexDirection: "column", alignItems: "center" }}>
      {title ? (
        <div
          dir="rtl"
          style={{
            fontFamily: FONTS.display,
            fontWeight: 700,
            fontSize: 40,
            color: COLORS.textAccentWarm,
            marginBottom: 26,
            opacity: interpolate(local, [4, 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          }}
        >
          {title}
        </div>
      ) : null}
      <div style={{ position: "relative", width: BOARD_W, height: boardH }}>
        {items.map((item, i) => {
          const at = itemsAtSec?.[i] !== undefined ? Math.round(itemsAtSec[i] * fps) - 3 : 4 + i * 5;
          if (local < at) return null;
          // grid slot (RTL reading order: first item top-right)
          const row = Math.floor(i / cols);
          const colInRow = i % cols;
          const inRow = Math.min(cols, items.length - row * cols);
          const rowW = inRow * w + (inRow - 1) * GAP;
          const gx = (BOARD_W + rowW) / 2 - (colInRow + 1) * w - colInRow * GAP;
          const gy = row * (h + GAP);
          // messy pile around the board centre
          const mx = BOARD_W / 2 - w / 2 + rnd(i, 1) * (BOARD_W * 0.3);
          const my = boardH / 2 - h / 2 + rnd(i, 2) * Math.min(160, boardH * 0.28);
          const mr = rnd(i, 3) * 24;

          // landing: falls in from above, overshoots, settles
          const land = spring({ frame: local - at, fps, config: { damping: 11, stiffness: 190, mass: 0.8 } });
          // snap: everything springs to the grid at once (1-frame ripple)
          const snap = spring({ frame: local - snapF - i, fps, config: { damping: 13, stiffness: 150, mass: 0.85 } });

          const x = interpolate(snap, [0, 1], [mx, gx]);
          const y = interpolate(snap, [0, 1], [my, gy]) - (1 - land) * 260;
          const rot = interpolate(snap, [0, 1], [mr, rnd(i, 4) * 1.6]) + (1 - land) * mr * 1.5;
          const s = interpolate(land, [0, 1], [1.45, 1]) * (1 + 0.06 * Math.sin(Math.PI * Math.min(1, Math.max(0, snap))));

          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: 0,
                top: 0,
                transform: `translate(${x}px, ${y}px) rotate(${rot}deg) scale(${s})`,
                opacity: interpolate(local - at, [0, 3], [0, 1], { extrapolateRight: "clamp" }),
                zIndex: snap > 0.5 ? i : 100 + i,
              }}
            >
              <Tile item={item} w={w} h={h} />
            </div>
          );
        })}
      </div>
    </div>
  );
};
