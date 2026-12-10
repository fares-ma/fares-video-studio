import type { EmoteKind, ReactionKind, ReelTimeline, SfxName, TransitionType } from "../types/timeline";
import { sceneFrames } from "./camera";

/**
 * Automatic cartoon SFX: every reaction, emote, gesture hand, punchline impact
 * and paper/ink transition gets its sound without writing it in the timeline.
 * A manual SFX within 4 frames always wins (the auto one is dropped).
 */
export interface SfxHit {
  frame: number;
  name: SfxName;
  volume: number;
}

const REACT: Partial<Record<ReactionKind, [SfxName, number]>> = {
  jump: ["boing", 0.16],
  squash: ["subtle_pop", 0.14],
  recoil: ["swish", 0.16],
  shake: ["swish", 0.12],
};

const EMOTE: Partial<Record<EmoteKind, [SfxName, number]>> = {
  idea: ["ding", 0.16],
  question: ["blip", 0.13],
  exclaim: ["blip", 0.15],
  sweat: ["drip", 0.14],
  sparkles: ["blip", 0.1],
  hearts: ["blip", 0.11],
  shock: ["impact", 0.12],
  anger: ["blip", 0.12],
};

const TRANSITION: Partial<Record<TransitionType, [SfxName, number]>> = {
  paperTear: ["tear", 0.2],
  inkWipe: ["soft_whoosh", 0.2],
};

export function autoSfx(timeline: ReelTimeline, fps: number): SfxHit[] {
  if (timeline.autoSfx === false) return [];
  const manual: number[] = [];
  const hits: SfxHit[] = [];
  for (const scene of timeline.scenes) {
    const { start } = sceneFrames(scene, fps);
    for (const s of scene.sfx ?? []) manual.push(start + Math.round(s.offsetSec * fps));
  }
  const add = (frame: number, [name, volume]: [SfxName, number]) => {
    if (manual.some((m) => Math.abs(m - frame) <= 4)) return;
    if (hits.some((h) => Math.abs(h.frame - frame) <= 2)) return;
    hits.push({ frame: Math.max(0, frame), name, volume });
  };
  for (const scene of timeline.scenes) {
    const { start } = sceneFrames(scene, fps);
    const tr = TRANSITION[scene.transition];
    if (tr) add(start - 6, tr);
    for (const im of scene.impacts ?? []) add(start + Math.round(im.atSec * fps), ["impact", 0.3 * (im.strength ?? 1)]);
    for (const cue of scene.poses ?? []) {
      const f = start + Math.round(cue.offsetSec * fps);
      if (cue.react && REACT[cue.react]) add(f, REACT[cue.react]!);
      if (cue.emote && EMOTE[cue.emote]) add(f + 3, EMOTE[cue.emote]!);
      for (const h of cue.hands ?? []) {
        if ((h.motion ?? "pop") !== "beat") add(f + Math.round((h.delaySec ?? 0) * fps), ["swish", 0.1]);
      }
    }
  }
  return hits;
}
