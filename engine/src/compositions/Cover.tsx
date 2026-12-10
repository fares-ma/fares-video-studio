import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { z } from "zod";
import { POSE_IDS, type PoseId } from "../data/posesManifest";
import { FONTS } from "../tokens/fonts";
import { COLORS } from "../tokens/theme";

/**
 * Reel cover / thumbnail (1080x1920). Everything important sits inside the
 * centre 1080x1350 band (y 285-1635) so the Instagram 4:5 / 3:4 grid crop and
 * the TikTok profile grid both keep the title and the face.
 */
export const coverSchema = z.object({
  kicker: z.string(),
  lines: z.array(z.object({ text: z.string(), gold: z.boolean().optional() })),
  pose: z.enum(POSE_IDS as unknown as [PoseId, ...PoseId[]]),
  badge: z.string().optional(),
});

export type CoverProps = z.infer<typeof coverSchema>;

export const Cover: React.FC<CoverProps> = ({ kicker, lines, pose, badge }) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(ellipse 90% 60% at 50% 48%, ${COLORS.bgCenterGlow} 0%, ${COLORS.bgPrimary} 55%, ${COLORS.bgVignette} 100%)`,
      overflow: "hidden",
    }}
  >
    <AbsoluteFill
      style={{
        backgroundImage: `url(${staticFile("images/textures/paper.png")})`,
        backgroundSize: "1080px auto",
        mixBlendMode: "overlay",
        opacity: 0.16,
      }}
    />
    {/* title block */}
    <div
      dir="rtl"
      lang="ar"
      style={{
        position: "absolute",
        top: 330,
        left: 50,
        right: 50,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 6,
      }}
    >
      <div
        style={{
          fontFamily: FONTS.body,
          fontWeight: 700,
          fontSize: 44,
          color: COLORS.bgVignette,
          background: COLORS.textHighlight,
          padding: "6px 26px",
          borderRadius: 999,
          transform: "rotate(-2deg)",
          marginBottom: 18,
        }}
      >
        {kicker}
      </div>
      {lines.map((l) => (
        <div
          key={l.text}
          style={{
            fontFamily: FONTS.display,
            fontWeight: FONTS.displayWeight,
            fontSize: Math.min(170, 1500 / Math.max(5, l.text.length)),
            lineHeight: 1.12,
            color: l.gold ? COLORS.textHighlight : COLORS.textPunchline,
            textShadow: "0 10px 0 #140207, 0 24px 44px rgba(15, 2, 6, 0.7)",
            whiteSpace: "nowrap",
          }}
        >
          {l.text}
        </div>
      ))}
    </div>
    {/* mascot */}
    <div style={{ position: "absolute", left: 540 - 520, top: 1640 - 1040, width: 1040, height: 1040 }}>
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <filter id="cover-rim" x="-15%" y="-15%" width="130%" height="130%">
          <feMorphology in="SourceAlpha" operator="dilate" radius="7" result="D" />
          <feFlood floodColor={COLORS.stickerRim} result="C" />
          <feComposite in="C" in2="D" operator="in" result="RIM" />
          <feOffset in="D" dy="16" result="O" />
          <feFlood floodColor="#140207" floodOpacity="0.9" result="S" />
          <feComposite in="S" in2="O" operator="in" result="SH" />
          <feMerge>
            <feMergeNode in="SH" />
            <feMergeNode in="RIM" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </svg>
      <Img src={staticFile(`images/poses/${pose}.png`)} style={{ width: 1040, height: 1040, filter: "url(#cover-rim)" }} />
    </div>
    {badge ? (
      <div
        dir="ltr"
        style={{
          position: "absolute",
          top: 1180,
          right: 110,
          fontFamily: FONTS.mono,
          fontWeight: 700,
          fontSize: 120,
          color: COLORS.textHighlight,
          textShadow: "0 8px 0 #140207",
          transform: "rotate(8deg)",
        }}
      >
        {badge}
      </div>
    ) : null}
  </AbsoluteFill>
);
