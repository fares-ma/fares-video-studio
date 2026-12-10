import React, { useId } from "react";
import {
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { HAND_BY_ID } from "../data/handsManifest";
import type { PoseId } from "../data/posesManifest";
import type { HandCue, PoseCue, ReactionKind } from "../types/timeline";
import { COLORS } from "../tokens/theme";
import { Emote } from "./Emote";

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
  /** 3D head turn (rotateY), + looks to the viewer's right */
  turnDeg?: number;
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

/** Body reaction transform for `t` frames after the cue started */
function reaction(kind: ReactionKind | undefined, t: number, fps: number) {
  const out = { x: 0, y: 0, rot: 0, sx: 1, sy: 1 };
  if (!kind) return out;
  const decay = (tau: number) => Math.exp(-t / tau);
  switch (kind) {
    case "jump": {
      const air = 13;
      if (t < air) out.y = -110 * Math.sin((Math.PI * t) / air);
      else {
        const land = spring({ frame: t - air, fps, config: { damping: 8, stiffness: 300, mass: 0.5 } });
        out.sy = 1 - 0.1 * (1 - land);
        out.sx = 1 + 0.08 * (1 - land);
      }
      break;
    }
    case "shake":
      out.rot = 7 * Math.sin(t * 1.25) * decay(14);
      out.x = 14 * Math.sin(t * 1.25) * decay(14);
      break;
    case "nod":
      out.y = 22 * Math.abs(Math.sin(t * 0.55)) * decay(16);
      out.rot = 2 * Math.sin(t * 0.55) * decay(16);
      break;
    case "tilt":
      out.rot = 9 * spring({ frame: t, fps, config: { damping: 11, stiffness: 140 } });
      break;
    case "squash": {
      const k = 1 - spring({ frame: t, fps, config: { damping: 7, stiffness: 260, mass: 0.6 } });
      out.sx = 1 + 0.14 * k;
      out.sy = 1 - 0.12 * k;
      break;
    }
    case "recoil": {
      const k = Math.sin(Math.min(1, t / 6) * Math.PI) * decay(10);
      out.y = 40 * k;
      out.rot = -6 * k;
      out.sx = out.sy = 1 + 0.07 * k;
      out.x = 10 * Math.sin(t * 2.2) * decay(8);
      break;
    }
  }
  return out;
}

function handTransform(h: HandCue, t: number, fps: number, loudness: number, frame: number) {
  const meta = HAND_BY_ID[h.id];
  const side = meta.pivot[0] < 400 ? -1 : 1;
  const local = t - Math.round((h.delaySec ?? 0) * fps);
  const pop = spring({ frame: local, fps, config: { damping: 11, stiffness: 210, mass: 0.7 } });
  let rot = side * 28 * (1 - pop) + 1.6 * Math.sin(frame * 0.11 + side);
  let y = 0;
  const motion = h.motion ?? "pop";
  if (motion === "wave") rot += 15 * Math.sin(local * 0.42) * pop;
  if (motion === "beat") {
    rot += side * 7 * loudness;
    y -= 14 * loudness;
  }
  if (motion === "shake") rot += 6 * Math.sin(local * 1.6);
  return {
    visible: local >= 0,
    scale: interpolate(pop, [0, 1], [0.35, 1]),
    rot,
    y,
    opacity: interpolate(local, [0, 3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
    pivot: meta.pivot,
    file: meta.file,
  };
}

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
  turnDeg = 0,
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
  const r = reaction(cue.react, sinceSwap, fps);
  const k = size / 800;

  return (
    <div
      style={{
        position: "absolute",
        left: centerX - size / 2,
        top,
        width: size,
        height: size,
        transform: `perspective(1800px) rotateY(${turnDeg}deg) translate(${r.x * k}px, ${(floatY + bobY + swapLift + r.y) * k}px) rotate(${floatRot + rotateDeg + r.rot}deg) scale(${swapScale * r.sx}, ${swapScale * bobScaleY * r.sy})`,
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
      {/* pose + separate hands share ONE sticker rim, so they read as one drawing */}
      <div style={{ position: "relative", width: size, height: size, filter: `url(#${filterId})` }}>
        <Img src={staticFile(`images/poses/${pose}.png`)} style={{ width: size, height: size, display: "block" }} />
        {(cue.hands ?? []).map((h, idx) => {
          const ht = handTransform(h, sinceSwap, fps, loudness, frame);
          if (!ht.visible) return null;
          return (
            <Img
              key={`${h.id}-${idx}`}
              src={staticFile(ht.file)}
              style={{
                position: "absolute",
                left: 0,
                top: 0,
                width: size,
                height: size,
                opacity: ht.opacity,
                transformOrigin: `${ht.pivot[0] * k}px ${ht.pivot[1] * k}px`,
                transform: `translateY(${ht.y * k}px) rotate(${ht.rot}deg) scale(${ht.scale})`,
              }}
            />
          );
        })}
      </div>
      {cue.emote ? <Emote kind={cue.emote} t={sinceSwap} fps={fps} size={size} /> : null}
    </div>
  );
};
