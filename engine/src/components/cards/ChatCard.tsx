import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONTS } from "../../tokens/fonts";
import { COLORS } from "../../tokens/theme";

/**
 * AI chat: my bubble pops in, the assistant shows "…" then types its reply
 * out character by character. Times are seconds from the scene start.
 */
export const ChatCard: React.FC<{
  title?: string;
  messages: { from: "me" | "ai"; text: string; atSec?: number }[];
  sceneStartFrame: number;
}> = ({ title, messages, sceneStartFrame }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame - sceneStartFrame;
  let auto = 8;
  return (
    <div
      style={{
        width: 880,
        backgroundColor: COLORS.bgCardDark,
        border: `1.5px solid ${COLORS.bgCardBorder}`,
        borderRadius: 30,
        padding: "26px 28px",
        boxShadow: "0 24px 52px rgba(10,1,4,0.72)",
        display: "flex",
        flexDirection: "column",
        gap: 18,
      }}
    >
      {title ? (
        <div style={{ display: "flex", alignItems: "center", gap: 12, color: COLORS.textSecondary, fontFamily: FONTS.mono, fontSize: 26 }}>
          <span style={{ width: 34, height: 34, borderRadius: 10, backgroundColor: COLORS.textHighlight, display: "inline-block" }} />
          {title}
        </div>
      ) : null}
      {messages.map((m, i) => {
        const at = m.atSec !== undefined ? Math.round(m.atSec * fps) : auto;
        auto = at + (m.from === "ai" ? 20 + m.text.length : 22);
        if (t < at) return null;
        const pop = spring({ frame: t - at, fps, config: { damping: 13, stiffness: 220, mass: 0.6 } });
        const mine = m.from === "me";
        // assistant: 10 frames of "…" then ~1.6 chars per frame
        const typing = !mine && t - at < 10;
        const shown = mine ? m.text : m.text.slice(0, Math.max(0, Math.floor((t - at - 10) * 1.6)));
        const caret = !mine && !typing && shown.length < m.text.length;
        return (
          <div
            key={i}
            dir="auto"
            style={{
              // like any chat app: my messages on the right, the assistant on the left
              alignSelf: mine ? "flex-end" : "flex-start",
              maxWidth: "82%",
              padding: "18px 24px",
              borderRadius: 26,
              borderBottomLeftRadius: mine ? 26 : 8,
              borderBottomRightRadius: mine ? 8 : 26,
              backgroundColor: mine ? COLORS.textHighlight : "#2A242A",
              color: mine ? "#1B0309" : COLORS.textPunchline,
              fontFamily: FONTS.body,
              fontWeight: 600,
              fontSize: 36,
              lineHeight: 1.35,
              unicodeBidi: "plaintext",
              transform: `scale(${interpolate(pop, [0, 1], [0.7, 1])})`,
              transformOrigin: mine ? "100% 100%" : "0% 100%",
              opacity: pop,
            }}
          >
            {typing ? (
              <span style={{ letterSpacing: 6 }}>
                {[0, 1, 2].map((d) => (
                  <span key={d} style={{ opacity: 0.35 + 0.65 * Math.max(0, Math.sin((t - at) * 0.5 - d)) }}>
                    •
                  </span>
                ))}
              </span>
            ) : (
              <>
                {shown}
                {caret ? <span style={{ opacity: Math.floor(t / 6) % 2 ? 1 : 0.2 }}>▍</span> : null}
              </>
            )}
          </div>
        );
      })}
    </div>
  );
};
