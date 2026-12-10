import React, { useMemo } from "react";
import {
  AbsoluteFill,
  Audio,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { BackgroundLayer } from "./components/BackgroundLayer";
import { activeFx, FxLayer, glitchStyle } from "./components/FxLayer";
import { HookBanner } from "./components/HookBanner";
import { TransitionOverlay } from "./components/TransitionOverlay";
import { MascotTrack } from "./components/MascotTrack";
import { SceneContent } from "./components/SceneContent";
import { WorldDecor } from "./components/WorldDecor";
import { loudnessAt } from "./engine/audio";
import { autoSfx } from "./engine/autoSfx";
import {
  cameraAt,
  computeStations,
  COVER_TRANSITIONS,
  impactAt,
  LEAD_FRAMES,
  sceneFrames,
  TRANSITION_FRAMES,
} from "./engine/camera";
import { VIDEO_CONFIG } from "./tokens/theme";
import type { ReelTimeline } from "./types/timeline";

export type ReelCompositionProps = {
  timeline: ReelTimeline;
};

const W = VIDEO_CONFIG.width;
const H = VIDEO_CONFIG.height;

export const ReelComposition: React.FC<ReelCompositionProps> = ({ timeline }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const { scenes } = timeline;

  const stations = useMemo(() => computeStations(scenes), [scenes]);
  const cam = cameraAt(frame, scenes, stations, fps);
  const autoHits = useMemo(() => autoSfx(timeline, fps), [timeline, fps]);

  // punchline impact: shake + punch-in on everything, plus a short flash
  const hit = impactAt(frame, scenes, fps);
  const shake = hit > 0.01
    ? `translate(${(Math.sin(frame * 2.7) * 26 * hit).toFixed(1)}px, ${(Math.cos(frame * 3.3) * 20 * hit).toFixed(1)}px) scale(${1 + 0.05 * hit})`
    : undefined;

  // cover transition (ink / paper) of the scene the camera is on
  const camScene = scenes[cam.index];
  let coverP = 0;
  if (cam.index > 0 && COVER_TRANSITIONS.has(camScene.transition)) {
    const t0 = sceneFrames(camScene, fps).start - LEAD_FRAMES;
    coverP = (frame - t0) / TRANSITION_FRAMES[camScene.transition];
  }

  // world -> screen: centre the camera's station, then zoom around frame centre
  const worldTransform = `translate(${W / 2}px, ${H / 2}px) scale(${cam.zoom}) translate(${-cam.x - W / 2}px, ${-cam.y - H / 2}px)`;

  const fadeStart = Math.max(0, durationInFrames - 15);
  const fadeToBlack = interpolate(frame, [fadeStart, durationInFrames - 1], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <AbsoluteFill style={{ transform: shake, transformOrigin: "50% 45%", ...glitchStyle(activeFx(scenes, frame, fps), frame) }}>
      <BackgroundLayer cameraX={cam.x} cameraY={cam.y} zoom={cam.zoom} />

      {timeline.audio ? <Audio src={staticFile(timeline.audio)} volume={1} /> : null}
      {timeline.bed ? (
        <Audio
          src={staticFile(timeline.bed.src)}
          loop
          // rhythmic bed: fades in/out and ducks under the voice
          volume={(f) => {
            const base = timeline.bed?.volume ?? 0.1;
            const edge = interpolate(f, [0, 20, durationInFrames - 30, durationInFrames], [0, 1, 1, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            return base * edge * (1 - 0.45 * loudnessAt(timeline.envelope, f, fps));
          }}
        />
      ) : null}

      {/* The infinite canvas */}
      <AbsoluteFill
        style={{
          transform: worldTransform,
          transformOrigin: "0 0",
          filter: cam.blur > 0.3 ? `blur(${cam.blur.toFixed(1)}px)` : undefined,
        }}
      >
        <WorldDecor stations={stations} cameraX={cam.x} cameraY={cam.y} />
        {scenes.map((scene, idx) => {
          const { start } = sceneFrames(scene, fps);
          const next = scenes[idx + 1];
          const after = scenes[idx + 2];
          const nextStart = next ? sceneFrames(next, fps).start : Infinity;
          // keep a scene alive while the camera travels away from it; behind a
          // focusPull it stays (blurred) until the beat after that
          const keepUntil = next?.transition === "focusPull"
            ? (after ? sceneFrames(after, fps).start + 10 : Infinity)
            : nextStart + 30;
          if (frame < start - LEAD_FRAMES - 2 || frame > keepUntil) return null;
          return (
            <SceneContent
              key={scene.id}
              scene={scene}
              x={stations[idx].x}
              y={stations[idx].y}
              recedeFromFrame={next?.transition === "focusPull" ? nextStart : null}
            />
          );
        })}
      </AbsoluteFill>

      <MascotTrack timeline={timeline} camera={cam} />
      </AbsoluteFill>

      {hit > 0.05 ? (
        <AbsoluteFill style={{ backgroundColor: "#F2E6D8", opacity: Math.min(0.42, hit * 0.42) * (hit > 0.7 ? 1 : 0.5), mixBlendMode: "screen" }} />
      ) : null}
      <FxLayer scenes={scenes} />
      <TransitionOverlay kind={camScene.transition} p={coverP} />
      {timeline.hookBanner ? <HookBanner {...timeline.hookBanner} /> : null}

      {autoHits.map((h, i) => (
        <Sequence key={`auto-sfx-${i}`} from={h.frame} durationInFrames={45}>
          <Audio src={staticFile(`sounds/sfx/${h.name}.wav`)} volume={h.volume} />
        </Sequence>
      ))}

      {/* Synced SFX (no background music) */}
      {scenes.flatMap((scene) => {
        const { start } = sceneFrames(scene, fps);
        return (scene.sfx ?? []).map((cue, sIdx) => (
          <Sequence
            key={`${scene.id}-sfx-${sIdx}`}
            from={Math.max(0, start + Math.round(cue.offsetSec * fps))}
            durationInFrames={60}
          >
            <Audio src={staticFile(`sounds/sfx/${cue.name}.wav`)} volume={cue.volume ?? 0.2} />
          </Sequence>
        ));
      })}

      {fadeToBlack > 0 ? (
        <AbsoluteFill style={{ backgroundColor: "#000", opacity: fadeToBlack }} />
      ) : null}
    </AbsoluteFill>
  );
};
