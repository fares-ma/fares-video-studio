import React from "react";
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
import { SceneLayer } from "./components/SceneLayer";
import type { ReelTimeline } from "./types/timeline";

export type ReelCompositionProps = {
  timeline: ReelTimeline;
};

export const ReelComposition: React.FC<ReelCompositionProps> = ({
  timeline,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const { scenes } = timeline;

  // Smooth global background parallax tied to active scene index
  let activeIndex = 0;
  for (let i = 0; i < scenes.length; i++) {
    if (frame >= Math.round(scenes[i].startSec * fps)) {
      activeIndex = i;
    }
  }
  const parallaxX = interpolate(activeIndex, [0, Math.max(1, scenes.length - 1)], [30, -30]);
  const parallaxY = interpolate(activeIndex, [0, Math.max(1, scenes.length - 1)], [20, -20]);

  // Clean 15-frame Outro Fade to Black
  const fadeStart = Math.max(0, durationInFrames - 15);
  const fadeToBlackOpacity = interpolate(
    frame,
    [fadeStart, durationInFrames - 1],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return (
    <AbsoluteFill style={{ backgroundColor: "#000000" }}>
      <BackgroundLayer parallaxX={parallaxX} parallaxY={parallaxY} />

      {/* Optional mastered Voiceover */}
      {timeline.audio ? (
        <Audio src={staticFile(timeline.audio)} volume={1} />
      ) : null}

      {/* Render active scenes + outgoing focusPull blurred scenes */}
      {scenes.map((scene, idx) => {
        const startFrame = Math.round(scene.startSec * fps);
        const endFrame = Math.round(scene.endSec * fps);
        const nextScene = scenes[idx + 1];
        const nextUsesDof = nextScene?.transition === "focusPull";
        const dofTailFrames = nextUsesDof ? 18 : 0;

        const visible =
          frame >= startFrame && frame < endFrame + dofTailFrames;

        const isReceding = nextUsesDof && frame >= endFrame;

        return (
          <React.Fragment key={scene.id}>
            {visible ? (
              <SceneLayer
                scene={scene}
                isFirstScene={idx === 0}
                dofRecedeStartFrame={isReceding ? endFrame : null}
              />
            ) : null}

            {/* Crisp synced SFX cues (no background music) */}
            {scene.sfx?.map((cue, sIdx) => {
              const sfxFrame = Math.max(
                0,
                startFrame + Math.round(cue.offsetSec * fps)
              );
              return (
                <Sequence
                  key={`${scene.id}-sfx-${sIdx}`}
                  from={sfxFrame}
                  durationInFrames={45}
                >
                  <Audio
                    src={staticFile(`sfx/${cue.name}.wav`)}
                    volume={cue.volume ?? 0.2}
                  />
                </Sequence>
              );
            })}
          </React.Fragment>
        );
      })}

      {/* Outro Fade to Black (15 frames / 0.5s) */}
      {fadeToBlackOpacity > 0 ? (
        <AbsoluteFill
          style={{
            backgroundColor: "#000000",
            opacity: fadeToBlackOpacity,
            pointerEvents: "none",
          }}
        />
      ) : null}
    </AbsoluteFill>
  );
};
