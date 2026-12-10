import React from "react";
import { Composition } from "remotion";
import { Cover, coverSchema } from "./compositions/Cover";
import { LIBRARY, Library, libraryLayout, LibrarySheet, SHEET_COLS, SHEET_TILE } from "./compositions/Library";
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
    {/* catalog of every reaction / hand / eye / emote / effect / card: npm run library */}
    <Composition id="library" component={Library} durationInFrames={libraryLayout().total} {...common} />
    <Composition
      id="library-sheet"
      component={LibrarySheet}
      durationInFrames={1}
      fps={VIDEO_CONFIG.fps}
      width={SHEET_COLS * SHEET_TILE.w}
      height={Math.ceil(LIBRARY.length / SHEET_COLS) * SHEET_TILE.h}
    />
  </>
);
