import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { COLORS } from "../tokens/theme";

interface BackgroundLayerProps {
  /** Subtle camera shift from active scene progress for 2.5D parallax */
  parallaxX?: number;
  parallaxY?: number;
}

export const BackgroundLayer: React.FC<BackgroundLayerProps> = ({
  parallaxX = 0,
  parallaxY = 0,
}) => {
  const frame = useCurrentFrame();
  // Very subtle alive glow drift
  const glowShiftY = interpolate(Math.sin(frame * 0.03), [-1, 1], [-18, 18]);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.bgPrimary,
        overflow: "hidden",
      }}
    >
      {/* Deep burgundy radial studio lighting + edge vignette */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 80% 62% at ${50 + parallaxX * 0.03}% ${
            44 + parallaxY * 0.02 + glowShiftY * 0.05
          }%, ${COLORS.bgCenterGlow} 0%, ${COLORS.bgPrimary} 52%, ${COLORS.bgVignette} 100%)`,
        }}
      />

      {/* Tactile paper cardstock grain texture */}
      <AbsoluteFill
        style={{
          transform: `translate(${parallaxX * 0.12}px, ${parallaxY * 0.12}px) scale(1.06)`,
          mixBlendMode: "overlay",
          opacity: 0.11,
          pointerEvents: "none",
        }}
      >
        <Img
          src={staticFile("textures/paper.png")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
          }}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
