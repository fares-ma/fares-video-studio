/**
 * 2.5D Infinite Canvas camera.
 *
 * Every scene lives at a "station" on one big world plane. The camera travels
 * between stations instead of cutting, so the previous scene slides away
 * (spatialPan), is glimpsed during a fast pull-back (whipZoom) or recedes behind
 * the new one in depth (focusPull).
 */
import { Easing, interpolate } from "remotion";
import { VIDEO_CONFIG } from "../tokens/theme";
import type { SceneLayout, SceneSpec, TransitionType } from "../types/timeline";

const W = VIDEO_CONFIG.width;
const H = VIDEO_CONFIG.height;

export interface Station {
  x: number;
  y: number;
}

/** Frames the camera move starts BEFORE the scene's first spoken word */
export const LEAD_FRAMES = 5;

export const TRANSITION_FRAMES: Record<TransitionType, number> = {
  spatialPan: 18,
  whipZoom: 13,
  focusPull: 14,
  fullScreenTypo: 10,
  inkWipe: 18,
  paperTear: 20,
};

/** Transitions that hide a hard camera cut under a full-frame overlay */
export const COVER_TRANSITIONS: ReadonlySet<TransitionType> = new Set(["inkWipe", "paperTear"]);

export function sceneLayout(scene: SceneSpec): SceneLayout {
  if (scene.layout) return scene.layout;
  if (scene.transition === "fullScreenTypo") return "typo";
  return scene.uiCard ? "card" : "hero";
}

// Diagonal directions used for whips so consecutive whips don't go the same way
const WHIP_DIRS = [
  { x: 1, y: 1 },
  { x: -1, y: 1 },
  { x: 1, y: -0.6 },
  { x: -1, y: -0.6 },
];

export function computeStations(scenes: SceneSpec[]): Station[] {
  const stations: Station[] = [{ x: 0, y: 0 }];
  let whipIdx = 0;
  for (let i = 1; i < scenes.length; i++) {
    const prev = stations[i - 1];
    const s = scenes[i];
    let dir = { x: 0, y: 0 };
    if (s.transition === "spatialPan") {
      // content enters FROM panFrom -> the new station lies in that direction
      const pf = s.panFrom ?? { x: 1, y: 1 };
      const m = Math.max(Math.abs(pf.x), Math.abs(pf.y), 1e-6);
      dir = { x: pf.x / m, y: pf.y / m };
    } else if (s.transition === "whipZoom" || s.transition === "fullScreenTypo" || COVER_TRANSITIONS.has(s.transition)) {
      dir = WHIP_DIRS[whipIdx++ % WHIP_DIRS.length];
    }
    // focusPull keeps the same station (depth change only)
    stations.push({
      x: prev.x + dir.x * W * 1.12,
      y: prev.y + dir.y * H * 1.06,
    });
  }
  return stations;
}

export interface CameraState {
  x: number;
  y: number;
  zoom: number;
  /** px of motion blur on the whole world while travelling fast */
  blur: number;
  /** -1..1 normalised velocity, used for parallax of screen-space layers */
  vx: number;
  vy: number;
  /** index of the scene the camera belongs to now */
  index: number;
}

export function sceneFrames(scene: SceneSpec, fps: number) {
  return {
    start: Math.round(scene.startSec * fps),
    end: Math.round(scene.endSec * fps),
  };
}

const easeInOut = Easing.bezier(0.65, 0, 0.25, 1);

export function cameraAt(
  frame: number,
  scenes: SceneSpec[],
  stations: Station[],
  fps: number
): CameraState {
  let index = 0;
  for (let i = 0; i < scenes.length; i++) {
    if (frame >= sceneFrames(scenes[i], fps).start - LEAD_FRAMES) index = i;
  }
  const scene = scenes[index];
  const { start, end } = sceneFrames(scene, fps);
  const to = stations[index];
  const from = stations[Math.max(0, index - 1)];
  const dur = TRANSITION_FRAMES[scene.transition];
  const t0 = start - LEAD_FRAMES;
  const cover = COVER_TRANSITIONS.has(scene.transition);
  // covered transitions cut at the midpoint, while the overlay hides the frame
  const p = index === 0 ? 1 : cover ? (frame >= t0 + dur / 2 ? 1 : 0) : interpolate(frame, [t0, t0 + dur], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const e = easeInOut(p);
  const arc = Math.sin(Math.PI * p);

  let zoom = 1;
  let blur = 0;
  if (index > 0) {
    if (scene.transition === "whipZoom") {
      zoom = 1 - 0.42 * arc;
      blur = 7 * arc;
    } else if (scene.transition === "spatialPan") {
      zoom = 1 - 0.1 * arc;
      blur = 2.5 * arc;
    } else if (scene.transition === "fullScreenTypo") {
      zoom = interpolate(e, [0, 1], [0.7, 1]);
      blur = 5 * arc;
    } else if (cover) {
      // small settle after the reveal
      zoom = interpolate(frame, [t0 + dur / 2, t0 + dur + 6], [1.06, 1], {
        easing: Easing.out(Easing.cubic),
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
    }
  }

  // Alive camera: slow push-in over the scene + tiny drift
  const alive = interpolate(frame, [start, Math.max(start + 1, end)], [1, 1.035], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const driftX = Math.sin(frame * 0.021) * 6;
  const driftY = Math.cos(frame * 0.017) * 8;

  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const speed = index === 0 || cover ? 0 : arc;

  return {
    x: from.x + dx * e + driftX,
    y: from.y + dy * e + driftY,
    zoom: zoom * alive,
    blur,
    vx: Math.sign(dx) * speed * Math.min(1, Math.abs(dx) / W),
    vy: Math.sign(dy) * speed * Math.min(1, Math.abs(dy) / H),
    index,
  };
}

/** Punchline impact 0..1 at this frame (sharp attack, quick decay) */
export function impactAt(frame: number, scenes: SceneSpec[], fps: number): number {
  let k = 0;
  for (const scene of scenes) {
    const { start } = sceneFrames(scene, fps);
    for (const im of scene.impacts ?? []) {
      const d = frame - (start + Math.round(im.atSec * fps));
      if (d >= 0 && d < 24) k = Math.max(k, (im.strength ?? 1) * Math.exp(-d / 5));
    }
  }
  return k;
}
