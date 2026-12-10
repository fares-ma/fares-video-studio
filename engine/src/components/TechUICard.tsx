import React from "react";
import {
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { FONTS } from "../tokens/fonts";
import { COLORS } from "../tokens/theme";
import type { UICardSpec } from "../types/timeline";
import { ChatCard } from "./cards/ChatCard";
import { ChecklistCard } from "./cards/ChecklistCard";
import { CountdownCard } from "./cards/CountdownCard";
import { ScreenCard } from "./cards/ScreenCard";
import { ScatterBoard } from "./ScatterBoard";

interface TechUICardProps {
  card: UICardSpec;
  sceneStartFrame: number;
  delayFrames?: number;
}

const WindowDots: React.FC<{ title: string; badge?: string }> = ({
  title,
  badge,
}) => (
  <div
    style={{
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      paddingBottom: 14,
      marginBottom: 16,
      borderBottom: `1px solid ${COLORS.bgCardBorder}`,
    }}
  >
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <span
        style={{
          width: 15,
          height: 15,
          borderRadius: "50%",
          backgroundColor: "#E05A5A",
          display: "inline-block",
        }}
      />
      <span
        style={{
          width: 15,
          height: 15,
          borderRadius: "50%",
          backgroundColor: COLORS.textHighlight,
          display: "inline-block",
        }}
      />
      <span
        style={{
          width: 15,
          height: 15,
          borderRadius: "50%",
          backgroundColor: "#4EC48E",
          display: "inline-block",
        }}
      />
      <span
        dir="ltr"
        style={{
          marginLeft: 10,
          fontFamily: FONTS.mono,
          fontWeight: 500,
          fontSize: 26,
          color: COLORS.textSecondary,
        }}
      >
        {title}
      </span>
    </div>
    {badge ? (
      <span
        dir="ltr"
        style={{
          fontFamily: FONTS.mono,
          fontWeight: 700,
          fontSize: 22,
          color: "#1B0309",
          backgroundColor: COLORS.textHighlight,
          padding: "4px 12px",
          borderRadius: 999,
        }}
      >
        {badge}
      </span>
    ) : null}
  </div>
);

export const TechUICard: React.FC<TechUICardProps> = ({
  card,
  sceneStartFrame,
  delayFrames = 10,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const localFrame = Math.max(0, frame - sceneStartFrame - delayFrames);

  const entry = spring({
    frame: localFrame,
    fps,
    config: { damping: 15, stiffness: 170, mass: 0.8 },
  });
  const translateY = interpolate(entry, [0, 1], [42, 0]);
  const scale = interpolate(entry, [0, 1], [0.92, 1]);
  const idleFloat = Math.sin((frame - sceneStartFrame) * 0.055) * 4;

  const baseCardStyle: React.CSSProperties = {
    width: "100%",
    maxWidth: 880,
    backgroundColor: COLORS.bgCardDark,
    border: `1.5px solid ${COLORS.bgCardBorder}`,
    borderRadius: 26,
    padding: "28px 34px",
    boxShadow:
      "0 24px 52px rgba(10, 1, 4, 0.72), 0 0 0 1px rgba(242, 169, 59, 0.08)",
    transform: `translateY(${translateY + idleFloat}px) scale(${scale})`,
    opacity: entry,
  };

  // new interactive cards bring their own frame; they still get the card entry motion
  const wrap = (node: React.ReactNode) => (
    <div style={{ transform: `translateY(${translateY + idleFloat}px) scale(${scale})`, opacity: entry }}>{node}</div>
  );
  if (card.kind === "chat") return wrap(<ChatCard title={card.title} messages={card.messages} sceneStartFrame={sceneStartFrame} />);
  if (card.kind === "screen")
    return wrap(<ScreenCard frame={card.frame} src={card.src} url={card.url} focus={card.focus} sceneStartFrame={sceneStartFrame} />);
  if (card.kind === "countdown")
    return <CountdownCard daysLeft={card.daysLeft} label={card.label} crossDays={card.crossDays} sceneStartFrame={sceneStartFrame} />;
  if (card.kind === "checklist")
    return <ChecklistCard title={card.title} items={card.items} tickAtSec={card.tickAtSec} sceneStartFrame={sceneStartFrame} />;

  if (card.kind === "scatter") {
    return (
      <ScatterBoard
        title={card.title}
        items={card.items}
        itemsAtSec={card.itemsAtSec}
        snapAtSec={card.snapAtSec}
        columns={card.columns}
        sceneStartFrame={sceneStartFrame}
      />
    );
  }

  if (card.kind === "prompt") {
    const charsVisible = Math.floor(
      interpolate(localFrame, [4, 44], [0, card.promptText.length], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    );
    const visiblePrompt = card.promptText.slice(0, charsVisible);

    return (
      <div style={baseCardStyle}>
        <WindowDots title={card.title} badge={card.badge ?? "PROMPT"} />
        <div
          dir="rtl"
          lang="ar"
          style={{
            fontFamily: FONTS.body,
            fontWeight: 500,
            fontSize: 40,
            lineHeight: 1.5,
            color: COLORS.textPunchline,
            unicodeBidi: "plaintext",
          }}
        >
          {visiblePrompt}
          <span
            style={{
              display: "inline-block",
              width: 3,
              height: 38,
              backgroundColor: COLORS.textHighlight,
              marginInlineStart: 4,
              verticalAlign: "middle",
              opacity: Math.floor(localFrame / 8) % 2 === 0 ? 1 : 0,
            }}
          />
        </div>
        {card.highlightSnippet ? (
          <div
            dir="ltr"
            style={{
              marginTop: 14,
              padding: "10px 14px",
              borderRadius: 12,
              backgroundColor: "rgba(242, 169, 59, 0.12)",
              border: "1px solid rgba(242, 169, 59, 0.35)",
              fontFamily: FONTS.mono,
              fontWeight: 700,
              fontSize: 28,
              color: COLORS.textHighlight,
            }}
          >
            {card.highlightSnippet}
          </div>
        ) : null}
      </div>
    );
  }

  if (card.kind === "code") {
    const cmdChars = Math.floor(
      interpolate(localFrame, [4, 34], [0, card.command.length], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    );
    const showOut = localFrame > 36 && Boolean(card.outputLine);

    return (
      <div style={baseCardStyle}>
        <WindowDots title={card.title} badge="CLI" />
        <div
          dir="ltr"
          style={{
            fontFamily: FONTS.mono,
            fontWeight: 700,
            fontSize: 34,
            lineHeight: 1.45,
            color: COLORS.textHighlight,
            wordBreak: "break-word",
          }}
        >
          <span style={{ color: COLORS.textSecondary, marginRight: 10 }}>$</span>
          {card.command.slice(0, cmdChars)}
        </div>
        {showOut ? (
          <div
            dir="ltr"
            style={{
              marginTop: 10,
              fontFamily: FONTS.mono,
              fontWeight: 500,
              fontSize: 28,
              color: "#6EE7B7",
              opacity: interpolate(localFrame, [36, 44], [0, 1], {
                extrapolateRight: "clamp",
              }),
            }}
          >
            {card.outputLine}
          </div>
        ) : null}
      </div>
    );
  }

  if (card.kind === "stat") {
    return (
      <div
        style={{
          ...baseCardStyle,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 24,
          padding: "24px 32px",
          border: "1.5px solid rgba(242, 169, 59, 0.36)",
        }}
      >
        <div dir="rtl" lang="ar" style={{ flex: 1 }}>
          <div
            style={{
              fontFamily: FONTS.display,
              fontWeight: 700,
              fontSize: 46,
              lineHeight: 1.3,
              color: COLORS.textPunchline,
            }}
          >
            {card.label}
          </div>
          {card.sublabel ? (
            <div
              style={{
                marginTop: 6,
                fontFamily: FONTS.body,
                fontWeight: 500,
                fontSize: 30,
                color: COLORS.textSecondary,
              }}
            >
              {card.sublabel}
            </div>
          ) : null}
        </div>
        <div
          dir="ltr"
          style={{
            fontFamily: FONTS.mono,
            fontWeight: 700,
            fontSize: 108,
            lineHeight: 1,
            color: COLORS.textHighlight,
            textShadow: "0 6px 0 #140207",
          }}
        >
          {card.metric}
        </div>
      </div>
    );
  }

  if (card.kind === "compare") {
    return (
      <div style={baseCardStyle}>
        <div
          dir="rtl"
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 16,
          }}
        >
          <div
            style={{
              padding: "20px 22px",
              borderRadius: 16,
              backgroundColor: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.08)",
            }}
          >
            <div
              style={{
                fontFamily: FONTS.body,
                fontWeight: 600,
                fontSize: 28,
                color: COLORS.textSecondary,
              }}
            >
              {card.leftLabel}
            </div>
            <div
              style={{
                marginTop: 8,
                fontFamily: FONTS.display,
                fontWeight: 700,
                fontSize: 40,
                color: "#9A9AA3",
              }}
            >
              {card.leftValue}
            </div>
          </div>
          <div
            style={{
              padding: "20px 22px",
              borderRadius: 16,
              backgroundColor: "rgba(242, 169, 59, 0.12)",
              border: "1.5px solid rgba(242, 169, 59, 0.45)",
            }}
          >
            <div
              style={{
                fontFamily: FONTS.body,
                fontWeight: 600,
                fontSize: 28,
                color: COLORS.textHighlight,
              }}
            >
              {card.rightLabel}
            </div>
            <div
              style={{
                marginTop: 8,
                fontFamily: FONTS.display,
                fontWeight: 700,
                fontSize: 40,
                color: COLORS.textPunchline,
              }}
            >
              {card.rightValue}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (card.kind === "list") {
    return (
      <div style={baseCardStyle}>
        {card.title ? <WindowDots title={card.title} /> : null}
        <div dir="rtl" lang="ar" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {card.items.map((item, i) => {
            const at = card.itemsAtSec?.[i] !== undefined
              ? Math.round(card.itemsAtSec[i] * fps) - delayFrames - 2
              : 6 + i * 6;
            const t = interpolate(localFrame, [at, at + 7], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            return (
              <div
                key={item}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 16,
                  opacity: t,
                  transform: `translateX(${(1 - t) * -30}px)`,
                  fontFamily: FONTS.body,
                  fontWeight: 600,
                  fontSize: 38,
                  color: COLORS.textPunchline,
                  unicodeBidi: "plaintext",
                }}
              >
                <span style={{ width: 14, height: 14, borderRadius: 4, backgroundColor: COLORS.textHighlight, flex: "none" }} />
                {item}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (card.kind !== "image") return null;
  return (
    <div style={baseCardStyle}>
      <WindowDots title={card.title} />
      <Img
        src={staticFile(card.src)}
        style={{
          width: "100%",
          maxHeight: 360,
          objectFit: "contain",
          borderRadius: 14,
        }}
      />
      {card.caption ? (
        <div
          dir="rtl"
          style={{
            marginTop: 12,
            fontFamily: FONTS.body,
            fontSize: 28,
            color: COLORS.textSecondary,
            textAlign: "center",
          }}
        >
          {card.caption}
        </div>
      ) : null}
    </div>
  );
};
