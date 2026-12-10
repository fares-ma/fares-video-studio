import React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { sceneFrames, sceneLayout } from "../engine/camera";
import { FONTS } from "../tokens/fonts";
import { SAFE_ZONES, VIDEO_CONFIG } from "../tokens/theme";
import type { SceneSpec } from "../types/timeline";
import { DoodlesLayer } from "./DoodlesLayer";
import { FollowCard } from "./FollowCard";
import { KineticTitle } from "./KineticTitle";
import { SalawatOrnament } from "./SalawatOrnament";
import { TechUICard } from "./TechUICard";

interface SceneContentProps {
  scene: SceneSpec;
  /** world position of this scene's 1080x1920 station */
  x: number;
  y: number;
  /** next scene uses focusPull -> this one recedes into depth from that frame */
  recedeFromFrame: number | null;
}

/**
 * Everything that belongs to one beat (headline, card, doodles, edge-bleed word),
 * laid out inside its own 1080x1920 station on the infinite canvas.
 */
export const SceneContent: React.FC<SceneContentProps> = ({ scene, x, y, recedeFromFrame }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { start } = sceneFrames(scene, fps);
  const layout = sceneLayout(scene);

  // DOF rack focus: recede behind the incoming scene
  let scale = 1;
  let blur = 0;
  let opacity = 1;
  let lift = 0;
  if (recedeFromFrame !== null) {
    const t = interpolate(frame, [recedeFromFrame - 3, recedeFromFrame + 12], [0, 1], {
      easing: Easing.out(Easing.cubic),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    scale = 1 - 0.14 * t;
    blur = 12 * t;
    opacity = 1 - 0.72 * t;
    lift = -50 * t;
  }
  // focusPull entry: arrive from slightly in front of the lens
  if (scene.transition === "focusPull") {
    const t = interpolate(frame, [start - 4, start + 10], [0, 1], {
      easing: Easing.out(Easing.cubic),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    scale *= 1.12 - 0.12 * t;
    blur = Math.max(blur, 10 * (1 - t));
    opacity *= t;
  }

  const calligraphy = scene.headlineFont === "calligraphy";
  const headSize = calligraphy ? 150 : layout === "card" ? 104 : 128;
  const bleedT = interpolate(frame - start, [0, 20], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: VIDEO_CONFIG.width,
        height: VIDEO_CONFIG.height,
        transform: `translateY(${lift}px) scale(${scale})`,
        transformOrigin: "50% 40%",
        filter: blur > 0.2 ? `blur(${blur.toFixed(1)}px)` : undefined,
        opacity,
      }}
    >
      {/* Edge-bleed: oversized outlined word cut by the frame edge */}
      {scene.edgeBleedWord ? (
        <div
          dir="rtl"
          lang="ar"
          style={{
            position: "absolute",
            top: layout === "typo" ? 1180 : 120,
            right: interpolate(bleedT, [0, 1], [-260, -120]),
            fontFamily: FONTS.display,
            fontWeight: FONTS.displayWeight,
            fontSize: layout === "typo" ? 520 : 420,
            lineHeight: 1,
            color: "rgba(242, 230, 216, 0.06)",
            WebkitTextStroke: "3px rgba(242, 230, 216, 0.22)",
            whiteSpace: "nowrap",
            opacity: bleedT,
          }}
        >
          {scene.edgeBleedWord}
        </div>
      ) : null}

      {scene.ornament === "salawat" ? (
        <SalawatOrnament sceneStartFrame={start} revealSec={scene.ornamentRevealSec ?? 1.5} />
      ) : null}

      {scene.doodles ? <DoodlesLayer doodles={scene.doodles} sceneStartFrame={start} /> : null}

      <div
        style={{
          position: "absolute",
          top: SAFE_ZONES.top,
          left: SAFE_ZONES.left,
          right: SAFE_ZONES.right,
          bottom: layout === "typo" ? SAFE_ZONES.bottom : layout === "card" ? 1920 - 1000 : 1920 - 760,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: layout === "typo" ? "center" : "flex-start",
          paddingTop: layout === "typo" ? 0 : layout === "card" || scene.ornament ? 40 : 150,
          gap: layout === "card" ? 56 : 40,
        }}
      >
        <KineticTitle
          words={scene.headline}
          subtext={scene.subtext}
          sceneStartFrame={start}
          fontSize={headSize}
          variant={layout === "typo" ? "stack" : "flow"}
          fontFamily={calligraphy ? FONTS.calligraphy : undefined}
        />
        {scene.uiCard ? <TechUICard card={scene.uiCard} sceneStartFrame={start} /> : null}
        {scene.endCard ? <FollowCard cta={scene.endCard.cta} note={scene.endCard.note} sceneStartFrame={start} /> : null}
      </div>
    </div>
  );
};
