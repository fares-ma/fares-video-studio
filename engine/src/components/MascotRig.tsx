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
import { EyeOverlay } from "./EyeOverlay";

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
    case "dramaZoom": {
      // snap in, hold, faint tremble
      const k = spring({ frame: t, fps, config: { damping: 18, stiffness: 420, mass: 0.5 } });
      out.sx = out.sy = 1 + 0.32 * k;
      out.y = -60 * k;
      out.x = 2.5 * Math.sin(t * 2.9) * k;
      break;
    }
    case "spin": {
      const p = Math.min(1, t / 18);
      const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      out.rot = 360 * e;
      out.y = -70 * Math.sin(Math.PI * p);
      break;
    }
    case "sink": {
      const k = spring({ frame: t, fps, config: { damping: 16, stiffness: 70 } });
      out.y = 150 * k;
      out.sy = 1 - 0.08 * k;
      out.sx = 1 + 0.04 * k;
      out.rot = -4 * k;
      break;
    }
    case "shiver":
      out.x = 5 * Math.sin(t * 3.1);
      out.rot = 1.2 * Math.sin(t * 2.3);
      out.sy = 1 - 0.015 * Math.abs(Math.sin(t * 1.7));
      break;
    case "peek": {
      const k = spring({ frame: t, fps, config: { damping: 13, stiffness: 110 } });
      out.y = 520 * (1 - k) + 160;
      out.rot = 14 * (1 - 0.3 * k) + 2 * Math.sin(t * 0.12);
      break;
    }
    case "happyBounce":
      out.y = -34 * Math.abs(Math.sin(t * 0.33));
      out.sy = 1 + 0.03 * Math.sin(t * 0.66);
      out.rot = 3 * Math.sin(t * 0.33);
      break;
    case "float":
      out.y = -30 - 26 * Math.sin(t * 0.06);
      out.rot = 2.5 * Math.sin(t * 0.045);
      break;
    case "leanIn": {
      const k = spring({ frame: t, fps, config: { damping: 12, stiffness: 150 } });
      out.sx = out.sy = 1 + 0.12 * k;
      out.y = 40 * k;
      out.rot = 4 * k;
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
  let x = 0;
  let extraScale = 1;
  const motion = h.motion ?? "pop";
  if (motion === "wave") rot += 15 * Math.sin(local * 0.42) * pop;
  if (motion === "thrust") {
    const k = Math.max(0, Math.sin(Math.min(1, local / 10) * Math.PI)) * Math.exp(-Math.max(0, local - 5) / 12);
    extraScale = 1 + 0.28 * k;
    x -= side * 30 * k;
    y -= 30 * k;
  }
  if (motion === "tap") {
    const k = Math.max(0, Math.sin(local * 0.55));
    y += 16 * k * k;
    rot += side * 4 * k;
  }
  if (motion === "swipe") {
    x += 34 * Math.sin(local * 0.3) * pop;
    rot += 8 * Math.sin(local * 0.3) * pop;
  }
  if (motion === "raise") {
    const k = spring({ frame: local, fps, config: { damping: 14, stiffness: 90 } });
    y += 260 * (1 - k);
    rot = side * 10 * (1 - k) + 1.2 * Math.sin(frame * 0.08);
  }
  if (motion === "drift") {
    x += 14 * Math.sin(local * 0.05 + side);
    y += 18 * Math.sin(local * 0.04);
    rot += 4 * Math.sin(local * 0.05);
  }
  if (motion === "beat") {
    rot += side * 7 * loudness;
    y -= 14 * loudness;
  }
  if (motion === "shake") rot += 6 * Math.sin(local * 1.6);
  return {
    visible: local >= 0,
    scale: (motion === "raise" ? 1 : interpolate(pop, [0, 1], [0.35, 1])) * extraScale,
    rot,
    x,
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
    !cue.eyes &&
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
        {cue.eyes ? <EyeOverlay pose={pose} kind={cue.eyes} t={sinceSwap} size={size} /> : null}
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
                transform: `translate(${ht.x * k}px, ${ht.y * k}px) rotate(${ht.rot}deg) scale(${ht.scale})`,
              }}
            />
          );
        })}
      </div>
      {cue.emote ? <Emote kind={cue.emote} t={sinceSwap} fps={fps} size={size} text={cue.emoteText} pose={pose} /> : null}
    </div>
  );
};
