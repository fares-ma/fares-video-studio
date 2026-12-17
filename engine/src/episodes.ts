import type { CoverProps } from "./compositions/Cover";
import { introReelTimeline } from "./data/timelines/00-intro-reel";
import { dotnetAgentFramework2027Timeline } from "./data/timelines/02-dotnet-agent-framework-2027";
import type { ReelTimeline } from "./types/timeline";

/**
 * Every episode, in order. Root.tsx turns each entry into two compositions:
 *   "<slug>"        the reel      (npm run render -- <slug>)
 *   "<slug>-cover"  the cover PNG (rendered by the same command)
 * The slug is also the folder name in 1-episodes/ and the voice file name (3-assets/voice/<slug>.mp3).
 */
export interface Episode {
  slug: string;
  timeline: ReelTimeline;
  cover: CoverProps;
}

export const EPISODES: Episode[] = [
  {
    slug: "00-intro-reel",
    timeline: introReelTimeline,
    cover: {
      kicker: "الحلقة 0 · مين أنا؟",
      lines: [{ text: "قبل الجيش" }, { text: "بـ 5 أسابيع", gold: true }],
      pose: "24_nervous_sweat",
    },
  },
  {
    slug: "02-dotnet-agent-framework-2027",
    timeline: dotnetAgentFramework2027Timeline,
    cover: {
      kicker: "الحلقة 2 · يوميات مبرمج",
      lines: [{ text: "خطة 2027" }, { text: "\u200E.NET + AI", gold: true }],
      pose: "04_excited_amazed",
    },
  },
];
