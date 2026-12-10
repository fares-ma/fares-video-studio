/**
 * Starting point for a new episode timeline (copy to NN-slug.ts, then register
 * it in src/episodes.ts). Not registered itself — it only has to typecheck.
 * Every field is documented in src/types/timeline.ts and docs/STYLE_GUIDE.md.
 */
import type { ReelTimeline } from "../../types/timeline";
// import envelope from "../envelopes/NN-slug.json";

export const templateTimeline: ReelTimeline = {
  fps: 30,
  audio: "voice/NN-slug.mp3",
  // envelope,
  bed: { src: "sounds/beds/bed_90bpm.wav", volume: 0.8 },
  hookBanner: { text: "جملة الشدّ هنا", highlight: "الكلمة الدهبي", untilSec: 2.2 },
  scenes: [
    {
      id: "01-hook",
      startSec: 0,
      endSec: 3,
      transition: "spatialPan",
      headline: [
        { text: "كلمة", atSec: 0.1 },
        { text: "مهمة", highlight: true, atSec: 0.5 },
      ],
      poses: [
        { offsetSec: 0, pose: "01_welcome_smile", react: "jump", emote: "sparkles" },
        { offsetSec: 1.5, pose: "33_talking_enthusiastic", hands: [{ id: "finger_up_L_02", motion: "beat" }] },
      ],
      sfx: [{ name: "subtle_pop", offsetSec: 0.5, volume: 0.18 }],
    },
  ],
};
