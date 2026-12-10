import React, { useId } from "react";
import {
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import type { PoseId } from "../data/posesManifest";
import type { PoseCue } from "../types/timeline";
import { COLORS } from "../tokens/theme";

interface MascotRigProps {
  cues: PoseCue[];
  /** frame the cue offsets are relative to */
  cueStartFrame: number;
  /** voice loudness 0..1 at this frame (lip-flap + head bob) */
  loudness: number;
  autoBlink?: boolean;
  /** screen-space placement of the 800x800 pose canvas */
  centerX: number;
  top: number;
  size: number;
  rotateDeg?: number;
  blur?: number;
  opacity?: number;
}

/** Head-only poses whose eyes are open and neutral enough to blink */
const BLINK_SAFE = new Set<PoseId>([
  "17_talking_open_mid",
  "19_deadpan_neutral",
  "20_looking_up_text",
  "21_side_glance_smirk",
  "33_talking_enthusiastic",
  "34_calm_neutral_smile",
  "35_impressed_ooh",
]);

/** Poses that are "just talking": lip-flap is on by default for these */
const TALK_POSES = new Set<PoseId>([
  "17_talking_open_mid",
  "33_talking_enthusiastic",
  "34_calm_neutral_smile",
]);

/** Mouth sprites (same head angle): closed -> mid -> wide */
const MOUTH_CLOSED: PoseId = "34_calm_neutral_smile";
const MOUTH_MID: PoseId = "17_talking_open_mid";
const MOUTH_WIDE: PoseId = "33_talking_enthusiastic";

export function activeCue(cues: PoseCue[], localSec: number): PoseCue {
  let cue = cues[0];
  for (const c of cues) if (localSec >= c.offsetSec) cue = c;
  return cue;
}

export const MascotRig: React.FC<MascotRigProps> = ({
  cues,
  cueStartFrame,
  loudness,
  autoBlink = true,
  centerX,
  top,
  size,
  rotateDeg = 0,
  blur = 0,
  opacity = 1,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const rawUid = useId();
  const filterId = `sticker-rim-${rawUid.replace(/[^a-zA-Z0-9_-]/g, "")}`;

  if (cues.length === 0) return null;

  const localFrame = Math.max(0, frame - cueStartFrame);
  const cue = activeCue(cues, localFrame / fps);
  const sinceSwap = Math.max(0, localFrame - Math.round(cue.offsetSec * fps));

  // ---- lip-flap ---------------------------------------------------------
  const talking = cue.talk ?? TALK_POSES.has(cue.pose);
  let pose: PoseId = cue.pose;
  if (talking) {
    pose = loudness > 0.82 ? MOUTH_WIDE : loudness > 0.38 ? MOUTH_MID : MOUTH_CLOSED;
  }

  // ---- blink (only with a closed-ish mouth, every ~3.2 s) --------------
  const blinkCycle = (localFrame + 37) % 96;
  if (
    autoBlink &&
    BLINK_SAFE.has(pose) &&
    loudness < 0.2 &&
    sinceSwap > 12 &&
    blinkCycle >= 72 &&
    blinkCycle <= 75
  ) {
    pose = "18_blink_smile";
  }

  // ---- motion -----------------------------------------------------------
  const swap = spring({ frame: sinceSwap, fps, config: { damping: 12, stiffness: 260, mass: 0.6 } });
  const swapScale = interpolate(swap, [0, 1], [0.9, 1]);
  const swapLift = interpolate(swap, [0, 1], [26, 0]);
  // PNGtuber-style bob driven by the voice
  const bobY = -16 * loudness;
  const bobScaleY = 1 + 0.025 * loudness;
  const floatY = Math.sin(frame * 0.085) * 8;
  const floatRot = Math.cos(frame * 0.06) * 1.1;

  return (
    <div
      style={{
        position: "absolute",
        left: centerX - size / 2,
        top,
        width: size,
        height: size,
        transform: `translateY(${floatY + bobY + swapLift}px) rotate(${floatRot + rotateDeg}deg) scale(${swapScale}, ${swapScale * bobScaleY})`,
        transformOrigin: "50% 75%",
        filter: blur > 0.2 ? `blur(${blur.toFixed(1)}px)` : undefined,
        opacity,
        pointerEvents: "none",
      }}
    >
      {/* Sticker rim + 2.5D shadow as an SVG filter applied to a Remotion <Img>
          (Img makes the renderer wait for every swapped pose to load -> no flicker) */}
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <defs>
          <filter id={filterId} x="-15%" y="-15%" width="130%" height="130%" colorInterpolationFilters="sRGB">
            <feMorphology in="SourceAlpha" operator="dilate" radius={5 * (size / 800) + 1} result="DILATED" />
            <feFlood floodColor={COLORS.stickerRim} floodOpacity="0.95" result="RIM_COLOR" />
            <feComposite in="RIM_COLOR" in2="DILATED" operator="in" result="RIM" />
            <feOffset in="DILATED" dx="0" dy={12 * (size / 800)} result="HARD_OFF" />
            <feFlood floodColor="#140207" floodOpacity="0.85" result="HARD_COLOR" />
            <feComposite in="HARD_COLOR" in2="HARD_OFF" operator="in" result="HARD" />
            <feOffset in="DILATED" dx="0" dy={26 * (size / 800)} result="SOFT_OFF" />
            <feGaussianBlur in="SOFT_OFF" stdDeviation={16 * (size / 800)} result="SOFT_BLUR" />
            <feFlood floodColor="#0B0104" floodOpacity="0.55" result="SOFT_COLOR" />
            <feComposite in="SOFT_COLOR" in2="SOFT_BLUR" operator="in" result="SOFT" />
            <feMerge>
              <feMergeNode in="SOFT" />
              <feMergeNode in="HARD" />
              <feMergeNode in="RIM" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
      </svg>
      <Img
        src={staticFile(`poses/${pose}.png`)}
        style={{ width: size, height: size, display: "block", filter: `url(#${filterId})` }}
      />
    </div>
  );
};
