import React from "react";
import { Composition } from "remotion";
import { Cover, coverSchema } from "./compositions/Cover";
import { EPISODES } from "./episodes";
import { ReelComposition, type ReelCompositionProps } from "./ReelComposition";
import { VIDEO_CONFIG } from "./tokens/theme";

const common = { fps: VIDEO_CONFIG.fps, width: VIDEO_CONFIG.width, height: VIDEO_CONFIG.height };

export const RemotionRoot: React.FC = () => (
  <>
    {EPISODES.map(({ slug, timeline, cover }) => {
      const lastEnd = timeline.scenes[timeline.scenes.length - 1]?.endSec ?? 1;
      return (
        <React.Fragment key={slug}>
          <Composition
            id={slug}
            component={ReelComposition}
            durationInFrames={Math.round(lastEnd * VIDEO_CONFIG.fps)}
            defaultProps={{ timeline } satisfies ReelCompositionProps}
            {...common}
          />
          <Composition
            id={`${slug}-cover`}
            component={Cover}
            schema={coverSchema}
            durationInFrames={1}
            defaultProps={cover}
            {...common}
          />
        </React.Fragment>
      );
    })}
  </>
);
