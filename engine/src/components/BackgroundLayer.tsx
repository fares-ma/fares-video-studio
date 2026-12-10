import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { COLORS } from "../tokens/theme";

interface BackgroundLayerProps {
  /** camera world position — the paper grain scrolls with it (far layer parallax) */
  cameraX: number;
  cameraY: number;
  zoom: number;
}

export const BackgroundLayer: React.FC<BackgroundLayerProps> = ({ cameraX, cameraY, zoom }) => {
  const frame = useCurrentFrame();
  const glowY = 44 + Math.sin(frame * 0.03) * 1.2;
  const grainSize = 1080 * (0.85 + 0.15 * zoom);

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.bgPrimary, overflow: "hidden" }}>
      {/* burgundy studio light + vignette (screen-space, stays put like a lens) */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 85% 60% at 50% ${glowY}%, ${COLORS.bgCenterGlow} 0%, ${COLORS.bgPrimary} 55%, ${COLORS.bgVignette} 100%)`,
        }}
      />
      {/* paper grain: tiles infinitely and drifts at 35% of the camera speed */}
      <AbsoluteFill
        style={{
          backgroundImage: `url(${staticFile("images/textures/paper.png")})`,
          backgroundSize: `${grainSize}px auto`,
          backgroundPosition: `${-cameraX * 0.35}px ${-cameraY * 0.35}px`,
          backgroundRepeat: "repeat",
          mixBlendMode: "overlay",
          opacity: 0.14,
        }}
      />
      {/* lens vignette on top of the grain */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse 120% 80% at 50% 45%, rgba(0,0,0,0) 55%, rgba(12,1,5,0.55) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};
