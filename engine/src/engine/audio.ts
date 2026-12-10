import type { AudioEnvelope } from "../types/timeline";

/** Smoothed voice loudness (0..1) at a video frame; 0 without an envelope. */
export function loudnessAt(env: AudioEnvelope | undefined, frame: number, fps: number): number {
  if (!env || env.values.length === 0) return 0;
  const f = (frame / fps) * env.fps;
  const i = Math.floor(f);
  if (i >= env.values.length) return 0; // voice has ended
  const v = (k: number) => env.values[Math.max(0, Math.min(env.values.length - 1, k))] ?? 0;
  // light 3-tap smoothing so the mouth doesn't chatter
  return (v(i - 1) + 2 * v(i) + v(i + 1)) / 4;
}
