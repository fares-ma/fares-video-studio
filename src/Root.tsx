import React from "react";
import { Composition } from "remotion";
import { Cover, coverSchema } from "./compositions/Cover";
import { FontCompare } from "./compositions/FontCompare";
import { ReelComposition, type ReelCompositionProps } from "./ReelComposition";
import { introReelTimeline } from "./data/introReelTimeline";
import { pilotTimeline } from "./data/pilotTimeline";
import { VIDEO_CONFIG } from "./tokens/theme";

const pilotLastEnd =
  pilotTimeline.scenes[pilotTimeline.scenes.length - 1]?.endSec ?? 12;
const introLastEnd =
  introReelTimeline.scenes[introReelTimeline.scenes.length - 1]?.endSec ?? 64.05;

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="IntroReel"
        component={ReelComposition}
        durationInFrames={Math.round(introLastEnd * VIDEO_CONFIG.fps)}
        fps={VIDEO_CONFIG.fps}
        width={VIDEO_CONFIG.width}
        height={VIDEO_CONFIG.height}
        defaultProps={{ timeline: introReelTimeline } satisfies ReelCompositionProps}
      />
      <Composition
        id="PilotReel"
        component={ReelComposition}
        durationInFrames={Math.round(pilotLastEnd * VIDEO_CONFIG.fps)}
        fps={VIDEO_CONFIG.fps}
        width={VIDEO_CONFIG.width}
        height={VIDEO_CONFIG.height}
        defaultProps={{ timeline: pilotTimeline } satisfies ReelCompositionProps}
      />
      <Composition
        id="IntroCover"
        component={Cover}
        schema={coverSchema}
        durationInFrames={1}
        fps={VIDEO_CONFIG.fps}
        width={VIDEO_CONFIG.width}
        height={VIDEO_CONFIG.height}
        defaultProps={{
          kicker: "الحلقة 0 · مين أنا؟",
          lines: [{ text: "قبل الجيش" }, { text: "بـ 5 أسابيع", gold: true }],
          pose: "24_nervous_sweat",
        }}
      />
      <Composition
        id="FontCompare"
        component={FontCompare}
        durationInFrames={1}
        fps={VIDEO_CONFIG.fps}
        width={VIDEO_CONFIG.width}
        height={VIDEO_CONFIG.height}
      />
    </>
  );
};
