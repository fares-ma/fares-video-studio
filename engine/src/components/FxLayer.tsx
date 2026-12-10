import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { sceneFrames } from "../engine/camera";
import { COLORS } from "../tokens/theme";
import type { FxCue, FxKind, SceneSpec } from "../types/timeline";

/**
 * Full-frame effects drawn over the whole reel (screen space):
 * confetti · speedLines · spotlight · glitch · rain.
 * `glitch` also needs the wrapper filter from glitchFilter().
 */
const W = 1080;
const H = 1920;

function rnd(i: number, salt: number) {
  const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return x - Math.floor(x);
}

const DEFAULT_DUR: Record<FxKind, number> = { confetti: 2.2, speedLines: 1.2, spotlight: 2.5, glitch: 0.5, rain: 3 };

export interface ActiveFx {
  kind: FxKind;
  /** frames since start */
  t: number;
  /** 0..1 over the effect */
  p: number;
  dur: number;
}

export function activeFx(scenes: SceneSpec[], frame: number, fps: number): ActiveFx[] {
  const out: ActiveFx[] = [];
  for (const scene of scenes) {
    const { start } = sceneFrames(scene, fps);
    for (const fx of scene.fx ?? ([] as FxCue[])) {
      const s = start + Math.round(fx.atSec * fps);
      const dur = Math.round((fx.durationSec ?? DEFAULT_DUR[fx.kind]) * fps);
      if (frame >= s && frame < s + dur) out.push({ kind: fx.kind, t: frame - s, p: (frame - s) / dur, dur });
    }
  }
  return out;
}

/** CSS filter + jitter for the glitch effect, applied to the whole picture */
export function glitchStyle(fx: ActiveFx[], frame: number): React.CSSProperties | undefined {
  const g = fx.find((f) => f.kind === "glitch");
  if (!g) return undefined;
  const on = rnd(frame, 9) > 0.35;
  if (!on) return undefined;
  const k = 4 + rnd(frame, 3) * 10;
  return {
    filter: `drop-shadow(${k}px 0 0 rgba(255,40,80,0.75)) drop-shadow(${-k}px 0 0 rgba(40,220,255,0.75))`,
    translate: `${(rnd(frame, 5) - 0.5) * 30}px ${(rnd(frame, 6) - 0.5) * 12}px`,
  };
}

const Confetti: React.FC<{ t: number; p: number }> = ({ t, p }) => (
  <>
    {[...Array(70)].map((_, i) => {
      const left = i % 2 === 0;
      const vx = (left ? 1 : -1) * (6 + rnd(i, 1) * 14);
      const vy = -(30 + rnd(i, 2) * 26);
      const g = 1.1;
      const x = (left ? 40 : W - 40) + vx * t;
      const y = H - 120 + vy * t + 0.5 * g * t * t;
      const colors = [COLORS.textHighlight, COLORS.textPunchline, "#E2453C", "#4EC48E", "#8FD3FF"];
      return (
        <div
          key={i}
          style={{
            position: "absolute",
            left: x,
            top: y,
            width: 14 + rnd(i, 3) * 10,
            height: 22 + rnd(i, 4) * 12,
            backgroundColor: colors[i % colors.length],
            borderRadius: 3,
            transform: `rotate(${t * (8 + rnd(i, 5) * 20)}deg) scaleX(${Math.cos(t * 0.3 + i)})`,
            opacity: interpolate(p, [0, 0.8, 1], [1, 1, 0]),
          }}
        />
      );
    })}
  </>
);

const SpeedLines: React.FC<{ t: number; p: number }> = ({ t, p }) => {
  const o = interpolate(p, [0, 0.1, 0.75, 1], [0, 1, 1, 0]);
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: o }}>
      {[...Array(48)].map((_, i) => {
        const a = (i / 48) * Math.PI * 2 + rnd(i, 1) * 0.08;
        const r0 = 420 + rnd(i + Math.floor(t / 2), 2) * 260;
        const r1 = 1400;
        const cx = W / 2;
        const cy = H * 0.48;
        const w = 4 + rnd(i, 3) * 14;
        const x0 = cx + Math.cos(a) * r0;
        const y0 = cy + Math.sin(a) * r0;
        const px = -Math.sin(a) * w;
        const py = Math.cos(a) * w;
        return (
          <path
            key={i}
            d={`M ${x0} ${y0} L ${cx + Math.cos(a) * r1 + px} ${cy + Math.sin(a) * r1 + py} L ${cx + Math.cos(a) * r1 - px} ${cy + Math.sin(a) * r1 - py} Z`}
            fill={i % 3 ? "#F2E6D8" : "#1B0309"}
            opacity={0.55}
          />
        );
      })}
    </svg>
  );
};

const Spotlight: React.FC<{ p: number }> = ({ p }) => {
  const o = interpolate(p, [0, 0.12, 0.85, 1], [0, 1, 1, 0]);
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        opacity: o,
        background: "radial-gradient(ellipse 430px 520px at 50% 58%, rgba(255,236,200,0.10) 0%, rgba(255,236,200,0.04) 55%, rgba(8,1,3,0.86) 100%)",
      }}
    />
  );
};

const Glitch: React.FC<{ t: number }> = ({ t }) => (
  <>
    {[...Array(6)].map((_, i) => {
      if (rnd(t * 7 + i, 1) < 0.45) return null;
      const y = rnd(t * 3 + i, 2) * H;
      const h = 8 + rnd(t + i, 3) * 60;
      return (
        <div
          key={i}
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: y,
            height: h,
            backgroundColor: i % 2 ? "rgba(40,220,255,0.18)" : "rgba(255,40,80,0.18)",
            transform: `translateX(${(rnd(t + i, 4) - 0.5) * 80}px)`,
            mixBlendMode: "screen",
          }}
        />
      );
    })}
  </>
);

const Rain: React.FC<{ t: number; p: number }> = ({ t, p }) => {
  const o = interpolate(p, [0, 0.1, 0.85, 1], [0, 1, 1, 0]);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: o, backgroundColor: "rgba(20,30,50,0.25)" }}>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        {[...Array(90)].map((_, i) => {
          const speed = 38 + rnd(i, 1) * 20;
          const x = rnd(i, 2) * (W + 200) - 100 - ((t * speed * 0.2) % 200);
          const y = ((rnd(i, 3) * H + t * speed) % (H + 120)) - 60;
          return <line key={i} x1={x} y1={y} x2={x - 10} y2={y + 46} stroke="#BFD9F2" strokeWidth={3} opacity={0.55} strokeLinecap="round" />;
        })}
      </svg>
    </div>
  );
};

export const FxLayer: React.FC<{ scenes: SceneSpec[] }> = ({ scenes }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fx = activeFx(scenes, frame, fps);
  if (fx.length === 0) return null;
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", overflow: "hidden" }}>
      {fx.map((f, i) => (
        <React.Fragment key={i}>
          {f.kind === "confetti" ? <Confetti t={f.t} p={f.p} /> : null}
          {f.kind === "speedLines" ? <SpeedLines t={f.t} p={f.p} /> : null}
          {f.kind === "spotlight" ? <Spotlight p={f.p} /> : null}
          {f.kind === "glitch" ? <Glitch t={f.t} /> : null}
          {f.kind === "rain" ? <Rain t={f.t} p={f.p} /> : null}
        </React.Fragment>
      ))}
    </div>
  );
};
