import type { PoseId } from "../data/posesManifest";

export type TransitionType =
  | "spatialPan"
  | "whipZoom"
  | "focusPull"
  | "fullScreenTypo";

export type SfxName =
  | "soft_whoosh"
  | "whip_whoosh"
  | "subtle_pop"
  | "ui_click"
  | "paper_rustle"
  | "chime_soft"
  | "kick_soft"
  | "snap"
  | "riser_short";

export interface WordToken {
  text: string;
  highlight?: boolean;
  mono?: boolean;
  /**
   * When the word is spoken, in seconds from the scene start (from Whisper).
   * The word pops in exactly then. Omitted -> staggered 4 frames apart.
   */
  atSec?: number;
  /** Optional smooth Arabic tatweel stretch during the scene */
  kashida?: {
    /** Character index inside `text` AFTER which tatweels are inserted */
    index: number;
    /** Target number of tatweel characters (ـ) at peak stretch */
    count: number;
    /** Seconds (from scene start) over which the stretch grows; default 0.9 */
    durationSec?: number;
  };
}

export interface PoseCue {
  /** Offset in seconds relative to scene start */
  offsetSec: number;
  pose: PoseId;
  /**
   * Lip-flap: swap between closed / open mouth head sprites while the voice is
   * loud. Only meaningful for head-only poses; default true for those.
   */
  talk?: boolean;
}

export type DoodleKind =
  | "arrow"
  | "circle"
  | "sparkle"
  | "grid"
  | "question"
  | "underline"
  | "burst"
  | "heart"
  | "dashArrow";

export interface DoodleSpec {
  kind: DoodleKind;
  x: number;
  y: number;
  scale?: number;
  rotationDeg?: number;
  color?: "cream" | "gold";
  delayFrames?: number;
}

export type UICardSpec =
  | {
      kind: "prompt";
      title: string;
      badge?: string;
      promptText: string;
      highlightSnippet?: string;
    }
  | {
      kind: "code";
      title: string;
      command: string;
      outputLine?: string;
    }
  | {
      kind: "compare";
      leftLabel: string;
      leftValue: string;
      rightLabel: string;
      rightValue: string;
    }
  | {
      kind: "stat";
      metric: string;
      label: string;
      sublabel?: string;
    }
  | {
      kind: "image";
      title: string;
      src: string;
      caption?: string;
    }
  | {
      kind: "list";
      title?: string;
      items: string[];
      /** when each item is spoken (seconds from scene start); staggered if omitted */
      itemsAtSec?: number[];
    };

export interface SfxCue {
  name: SfxName;
  /** Offset in seconds relative to scene start */
  offsetSec: number;
  volume?: number;
}

/**
 * Where things sit inside the 1080x1920 frame.
 *  hero: big headline on top, big mascot below (default without a card)
 *  card: headline on top, UI card in the middle, smaller mascot to one side
 *  typo: full-screen stacked words, mascot leaves the frame
 */
export type SceneLayout = "hero" | "card" | "typo";

export interface SceneSpec {
  id: string;
  startSec: number;
  endSec: number;
  transition: TransitionType;
  /** Direction the new scene comes FROM (camera travels the other way) */
  panFrom?: { x: number; y: number };
  /** 2-4 selective headline words */
  headline: WordToken[];
  /** Optional shorter explanatory subtext */
  subtext?: string;
  /** Optional oversized outlined word bleeding off the frame edge */
  edgeBleedWord?: string;
  /** Mascot pose cues within the scene (ignored in typo layout) */
  poses?: PoseCue[];
  /** Enable natural periodic blink on compatible head-only poses */
  autoBlink?: boolean;
  /** Optional dark Editorial Tech UI card */
  uiCard?: UICardSpec;
  /** Optional animated Trim-Path doodles */
  doodles?: DoodleSpec[];
  /** Synced crisp SFX cues */
  sfx?: SfxCue[];
  /** Layout override; derived from transition / uiCard when omitted */
  layout?: SceneLayout;
  /** Side the mascot stands on in card layout; alternates when omitted */
  mascotSide?: "left" | "right";
}

export interface AudioEnvelope {
  fps: number;
  /** Loudness per video frame, 0..1 */
  values: number[];
}

export interface ReelTimeline {
  fps: number;
  /** Optional staticFile path relative to public/, e.g. "audio/reel01.mp3" */
  audio?: string;
  /** Voice loudness per frame for lip-flap / head bob (scripts/audio-envelope.mjs) */
  envelope?: AudioEnvelope;
  /** Optional rhythmic bed (kick/shaker loop) under the voice, staticFile path */
  bed?: { src: string; volume?: number };
  scenes: SceneSpec[];
}
