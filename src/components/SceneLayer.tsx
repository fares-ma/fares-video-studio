import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { FONTS } from "../tokens/fonts";
import { SAFE_ZONES } from "../tokens/theme";
import type { SceneSpec } from "../types/timeline";
import { DoodlesLayer } from "./DoodlesLayer";
import { KineticTitle } from "./KineticTitle";
import { MascotRig } from "./MascotRig";
import { TechUICard } from "./TechUICard";

interface SceneLayerProps {
  scene: SceneSpec;
  isFirstScene: boolean;
  /** Non-null when this scene has ended and is receding behind the next scene via focusPull */
  dofRecedeStartFrame?: number | null;
}

export const SceneLayer: React.FC<SceneLayerProps> = ({
  scene,
  isFirstScene,
  dofRecedeStartFrame = null,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const startFrame = Math.round(scene.startSec * fps);
  const endFrame = Math.round(scene.endSec * fps);
  const localFrame = frame - startFrame;
  const durationFrames = Math.max(1, endFrame - startFrame);

  // Alive subtle camera drift throughout every scene (1.00 -> 1.035)
  const aliveZoom = interpolate(
    localFrame,
    [0, durationFrames],
    [1.0, 1.035],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Entry camera transform depending on transition vocabulary
  let entryTranslateX = 0;
  let entryTranslateY = 0;
  let entryScale = 1;
  let entryBlur = 0;
  let entryOpacity = 1;

  if (!isFirstScene) {
    if (scene.transition === "spatialPan") {
      const pan = spring({
        frame: Math.max(0, localFrame),
        fps,
        config: { damping: 17, stiffness: 130, mass: 0.9 },
      });
      const fromX = scene.panFrom?.x ?? 260;
      const fromY = scene.panFrom?.y ?? -140;
      entryTranslateX = interpolate(pan, [0, 1], [fromX, 0]);
      entryTranslateY = interpolate(pan, [0, 1], [fromY, 0]);
      entryOpacity = interpolate(localFrame, [0, 5], [0.15, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
    } else if (scene.transition === "whipZoom") {
      const whip = spring({
        frame: Math.max(0, localFrame),
        fps,
        config: { damping: 13, stiffness: 195, mass: 0.7 },
      });
      entryScale = interpolate(whip, [0, 1], [0.76, 1.0]);
      entryBlur = interpolate(localFrame, [0, 6], [6, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      entryOpacity = interpolate(localFrame, [0, 4], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
    } else if (scene.transition === "focusPull") {
      const pull = spring({
        frame: Math.max(0, localFrame),
        fps,
        config: { damping: 16, stiffness: 120, mass: 0.9 },
      });
      entryScale = interpolate(pull, [0, 1], [1.08, 1.0]);
      entryBlur = interpolate(localFrame, [0, 8], [8, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      entryOpacity = interpolate(localFrame, [0, 7], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
    } else if (scene.transition === "fullScreenTypo") {
      const snap = spring({
        frame: Math.max(0, localFrame),
        fps,
        config: { damping: 14, stiffness: 210, mass: 0.75 },
      });
      entryScale = interpolate(snap, [0, 1], [0.85, 1.0]);
      entryOpacity = interpolate(localFrame, [0, 4], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
    }
  }

  // Outgoing DOF Rack Focus state when receding behind the next scene
  let recedeScale = 1;
  let recedeBlur = 0;
  let recedeOpacity = 1;
  let recedeTranslateY = 0;

  if (dofRecedeStartFrame !== null) {
    const rf = Math.max(0, frame - dofRecedeStartFrame);
    const t = interpolate(rf, [0, 15], [0, 1], {
      easing: Easing.out(Easing.cubic),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    recedeScale = interpolate(t, [0, 1], [1.0, 0.88]);
    recedeBlur = interpolate(t, [0, 1], [0, 12]);
    recedeOpacity = interpolate(t, [0, 1], [1.0, 0.24]);
    recedeTranslateY = interpolate(t, [0, 1], [0, -36]);
  }

  const totalScale = aliveZoom * entryScale * recedeScale;
  const totalBlur = Math.max(entryBlur, recedeBlur);
  const totalOpacity = entryOpacity * recedeOpacity;
  const isFullTypo = scene.transition === "fullScreenTypo";
  const hasMascot = !isFullTypo && Boolean(scene.poses && scene.poses.length > 0);
  const hasCard = Boolean(scene.uiCard);

  return (
    <AbsoluteFill
      style={{
        transform: `translate(${entryTranslateX}px, ${
          entryTranslateY + recedeTranslateY
        }px) scale(${totalScale})`,
        transformOrigin: "50% 45%",
        filter: totalBlur > 0.1 ? `blur(${totalBlur.toFixed(1)}px)` : undefined,
        opacity: totalOpacity,
        pointerEvents: "none",
      }}
    >
      {/* Optional decorative Edge-Bleed oversized word behind focal elements */}
      {scene.edgeBleedWord ? (
        <div
          dir="rtl"
          lang="ar"
          style={{
            position: "absolute",
            top: isFullTypo ? 280 : 210,
            right: -70,
            fontFamily: FONTS.display,
            fontWeight: 700,
            fontSize: 280,
            lineHeight: 0.95,
            color: "rgba(242, 230, 216, 0.045)",
            whiteSpace: "nowrap",
            userSelect: "none",
          }}
        >
          {scene.edgeBleedWord}
        </div>
      ) : null}

      {/* Trim-Path SVG Doodles */}
      {scene.doodles ? (
        <DoodlesLayer doodles={scene.doodles} sceneStartFrame={startFrame} />
      ) : null}

      {/* Safe-Zone Focal Container (top:180, right:140, bottom:340, left:60) */}
      <div
        style={{
          position: "absolute",
          top: SAFE_ZONES.top,
          left: SAFE_ZONES.left,
          right: SAFE_ZONES.right,
          bottom: SAFE_ZONES.bottom,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: isFullTypo ? "center" : "flex-start",
          paddingTop: isFullTypo ? 0 : hasCard ? 60 : 155,
          gap: isFullTypo ? 54 : 42,
        }}
      >
        <KineticTitle
          words={scene.headline}
          subtext={scene.subtext}
          sceneStartFrame={startFrame}
          fontSize={isFullTypo ? 108 : hasCard ? 80 : 90}
          align="center"
        />

        {scene.uiCard ? (
          <TechUICard card={scene.uiCard} sceneStartFrame={startFrame} />
        ) : null}
      </div>

      {/* Head-Anchor Normalized Floating Mascot positioned clear of right UI buttons */}
      {hasMascot && scene.poses ? (
        <div
          style={{
            position: "absolute",
            inset: 0,
            transform: "translateX(-40px)",
          }}
        >
          <MascotRig
            cues={scene.poses}
            sceneStartFrame={startFrame}
            autoBlink={scene.autoBlink ?? true}
            bottom={hasCard ? 245 : 275}
            size={hasCard ? 640 : 680}
          />
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
