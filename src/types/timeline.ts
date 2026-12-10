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
  | "chime_soft";

export interface WordToken {
  text: string;
  highlight?: boolean;
  mono?: boolean;
  /** Optional smooth Arabic tatweel stretch during the scene */
  kashida?: {
    /** Character index inside `text` AFTER which tatweels are inserted */
    index: number;
    /** Target number of tatweel characters (\u0640) at peak stretch */
    count: number;
  };
}

export interface PoseCue {
  /** Offset in seconds relative to scene start */
  offsetSec: number;
  pose: PoseId;
}

export type DoodleKind =
  | "arrow"
  | "circle"
  | "sparkle"
  | "grid"
  | "question"
  | "underline"
  | "burst";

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
    };

export interface SfxCue {
  name: SfxName;
  /** Offset in seconds relative to scene start */
  offsetSec: number;
  volume?: number;
}

export interface SceneSpec {
  id: string;
  startSec: number;
  endSec: number;
  transition: TransitionType;
  /** Direction vector for spatialPan entry */
  panFrom?: { x: number; y: number };
  /** 2-4 selective headline words */
  headline: WordToken[];
  /** Optional shorter explanatory subtext */
  subtext?: string;
  /** Optional oversized background word clipped at canvas edge */
  edgeBleedWord?: string;
  /** Mascot pose cues within the scene (omit in fullScreenTypo if mascot hides) */
  poses?: PoseCue[];
  /** Enable natural periodic blink on compatible head-only poses */
  autoBlink?: boolean;
  /** Optional dark Editorial Tech UI card */
  uiCard?: UICardSpec;
  /** Optional animated Trim-Path doodles */
  doodles?: DoodleSpec[];
  /** Synced crisp SFX cues */
  sfx?: SfxCue[];
}

export interface ReelTimeline {
  fps: number;
  /** Optional staticFile path relative to public/, e.g. "audio/reel01.mp3" */
  audio?: string;
  scenes: SceneSpec[];
}
