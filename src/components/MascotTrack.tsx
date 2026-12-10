import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { loudnessAt } from "../engine/audio";
import { LEAD_FRAMES, sceneFrames, sceneLayout, type CameraState } from "../engine/camera";
import type { ReelTimeline, SceneSpec } from "../types/timeline";
import { MascotRig } from "./MascotRig";

/**
 * Screen-space mascot that lives across the whole reel: it walks to a new spot
 * for every scene (big & centred in hero beats, smaller on one side next to a
 * UI card, leaves the frame for full-screen typography) instead of popping in
 * and out with each scene.
 */
interface Placement {
  centerX: number;
  /** y of the top of the hair */
  headTop: number;
  size: number;
  rotate: number;
  out: boolean;
}

const HEAD_TOP_IN_CANVAS = 140 / 800;

function mascotSide(scene: SceneSpec, index: number): "left" | "right" {
  return scene.mascotSide ?? (index % 2 === 0 ? "left" : "right");
}

export function placementFor(scene: SceneSpec, index: number): Placement {
  const layout = sceneLayout(scene);
  if (scene.ornament) {
    // calm beat: smaller, centred, below the ornament
    return { centerX: 540, headTop: 1150, size: 860, rotate: 0, out: false };
  }
  if (layout === "card") {
    const side = mascotSide(scene, index);
    return {
      centerX: side === "left" ? 310 : 680,
      headTop: 1040,
      size: 880,
      rotate: side === "left" ? -3 : 3,
      out: false,
    };
  }
  if (layout === "typo") {
    return { centerX: 500, headTop: 2050, size: 900, rotate: 8, out: true };
  }
  return { centerX: 500, headTop: 760, size: 1080, rotate: 0, out: false };
}

function mix(a: Placement, b: Placement, t: number): Placement {
  const m = (x: number, y: number) => x + (y - x) * t;
  return {
    centerX: m(a.centerX, b.centerX),
    headTop: m(a.headTop, b.headTop),
    size: m(a.size, b.size),
    rotate: m(a.rotate, b.rotate),
    out: t < 0.5 ? a.out : b.out,
  };
}

export const MascotTrack: React.FC<{ timeline: ReelTimeline; camera: CameraState }> = ({
  timeline,
  camera,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { scenes } = timeline;
  const i = camera.index;
  const scene = scenes[i];
  const { start } = sceneFrames(scene, fps);

  const target = placementFor(scene, i);
  const prev = i > 0 ? placementFor(scenes[i - 1], i - 1) : target;
  const move = i === 0
    ? 1
    : spring({
        frame: frame - (start - LEAD_FRAMES),
        fps,
        config: { damping: 15, stiffness: 110, mass: 0.9 },
      });
  // first scene: rise in from below
  const intro = i === 0
    ? spring({ frame, fps, config: { damping: 14, stiffness: 120 } })
    : 1;
  const p = mix(prev, target, move);

  // Which poses to show: this scene's, or the last pose of the previous scene
  // while the mascot is leaving for a typo beat.
  let cues = scene.poses ?? [];
  let cueStart = start;
  if (cues.length === 0 && i > 0) {
    const ps = scenes[i - 1];
    if (ps.poses?.length) {
      cues = [ps.poses[ps.poses.length - 1]];
      cueStart = sceneFrames(ps, fps).start;
    }
  }
  if (cues.length === 0) return null;

  const loud = loudnessAt(timeline.envelope, frame, fps);
  const size = p.size;
  const top = p.headTop - HEAD_TOP_IN_CANVAS * size + interpolate(intro, [0, 1], [700, 0]);
  // 2.5D parallax: the mascot is "closer" than the world, so it drifts against
  // the camera travel a little and gets a touch of motion blur on fast moves.
  const parallaxX = -camera.vx * 70;
  const parallaxY = -camera.vy * 90;

  if (top > 1920) return null;

  return (
    <MascotRig
      cues={cues}
      cueStartFrame={cueStart}
      loudness={loud}
      autoBlink={scene.autoBlink ?? true}
      centerX={p.centerX + parallaxX}
      top={top + parallaxY}
      size={size}
      rotateDeg={p.rotate}
      blur={camera.blur * 0.5}
    />
  );
};
