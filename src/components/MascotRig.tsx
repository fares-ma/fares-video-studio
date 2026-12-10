import React, { useId } from "react";
import {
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
  sceneStartFrame: number;
  autoBlink?: boolean;
  /** Optional vertical placement inside 1080x1920 */
  bottom?: number;
  size?: number;
}

const HEAD_ONLY_BLINK_SAFE = new Set<PoseId>([
  "17_talking_open_mid",
  "19_deadpan_neutral",
  "20_looking_up_text",
  "21_side_glance_smirk",
  "33_talking_enthusiastic",
  "34_calm_neutral_smile",
]);

export const MascotRig: React.FC<MascotRigProps> = ({
  cues,
  sceneStartFrame,
  autoBlink = true,
  bottom = 175,
  size = 640,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const rawUid = useId();
  const filterId = `sticker-rim-${rawUid.replace(/[^a-zA-Z0-9_-]/g, "")}`;

  if (cues.length === 0) return null;

  const localFrame = Math.max(0, frame - sceneStartFrame);
  const localSec = localFrame / fps;

  // Find active pose cue and when it started for snappy micro-bounce
  let activeCue = cues[0];
  for (const cue of cues) {
    if (localSec >= cue.offsetSec) {
      activeCue = cue;
    }
  }
  const cueStartFrame = Math.round(activeCue.offsetSec * fps);
  const sinceSwap = Math.max(0, localFrame - cueStartFrame);

  // Subtle automatic blink for 4 frames every ~3.2s on compatible head-only poses
  const blinkCycle = localFrame % 96;
  const shouldBlink =
    autoBlink &&
    HEAD_ONLY_BLINK_SAFE.has(activeCue.pose) &&
    sinceSwap > 12 &&
    blinkCycle >= 72 &&
    blinkCycle <= 75;

  const displayPose: PoseId = shouldBlink ? "18_blink_smile" : activeCue.pose;

  // Snappy pose-swap micro-bounce (0.93 -> 1.0)
  const swapBounce = spring({
    frame: sinceSwap,
    fps,
    config: { damping: 14, stiffness: 240, mass: 0.7 },
  });
  const scale = interpolate(swapBounce, [0, 1], [0.93, 1.0]);

  // Gentle alive floating motion
  const floatY = Math.sin(localFrame * 0.09) * 7;
  const floatRot = Math.cos(localFrame * 0.065) * 0.85;

  return (
    <div
      style={{
        position: "absolute",
        left: "50%",
        bottom,
        width: size,
        height: size,
        transform: `translateX(-50%) translateY(${floatY}px) rotate(${floatRot}deg) scale(${scale})`,
        transformOrigin: "50% 62%",
        pointerEvents: "none",
      }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 800 800"
        style={{ overflow: "visible", display: "block" }}
      >
        <defs>
          <filter id={filterId} x="-12%" y="-12%" width="124%" height="124%">
            <feMorphology
              in="SourceAlpha"
              operator="dilate"
              radius="4"
              result="DILATED"
            />
            <feFlood
              floodColor={COLORS.stickerRim}
              floodOpacity="0.92"
              result="RIM_COLOR"
            />
            <feComposite
              in="RIM_COLOR"
              in2="DILATED"
              operator="in"
              result="RIM"
            />
            <feOffset in="DILATED" dx="0" dy="14" result="SHADOW_OFFSET" />
            <feGaussianBlur
              in="SHADOW_OFFSET"
              stdDeviation="10"
              result="SHADOW_BLUR"
            />
            <feFlood
              floodColor="#110105"
              floodOpacity="0.72"
              result="SHADOW_COLOR"
            />
            <feComposite
              in="SHADOW_COLOR"
              in2="SHADOW_BLUR"
              operator="in"
              result="SHADOW"
            />
            <feMerge>
              <feMergeNode in="SHADOW" />
              <feMergeNode in="RIM" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <image
          href={staticFile(`poses/${displayPose}.png`)}
          x="0"
          y="0"
          width="800"
          height="800"
          filter={`url(#${filterId})`}
        />
      </svg>
    </div>
  );
};
