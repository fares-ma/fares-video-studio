import type { HandId } from "../data/handsManifest";
import type { PoseId } from "../data/posesManifest";

export type TransitionType =
  | "spatialPan"
  | "whipZoom"
  | "focusPull"
  | "fullScreenTypo"
  /** ink blot floods the frame, the camera cuts underneath, the blot opens up */
  | "inkWipe"
  /** a cream paper sheet slides over and tears away to reveal the next beat */
  | "paperTear";

export type SfxName =
  | "soft_whoosh"
  | "whip_whoosh"
  | "subtle_pop"
  | "ui_click"
  | "paper_rustle"
  | "chime_soft"
  | "kick_soft"
  | "snap"
  | "riser_short"
  | "boing"
  | "ding"
  | "blip"
  | "swish"
  | "drip"
  | "tear"
  | "impact";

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
  /**
   * Separate gesture hands laid over the face (any face, e.g. a talking one).
   * Hands share the head anchor, so they land where they were drawn.
   */
  hands?: HandCue[];
  /** One-shot body reaction when this cue starts */
  react?: ReactionKind;
  /** Cartoon emote drawn around the head while this cue is active */
  emote?: EmoteKind;
}

/**
 *  pop:    springs in from the wrist (default)
 *  wave:   keeps waving from the wrist
 *  beat:   bounces on the voice (talking gestures)
 *  shake:  quick nervous shake
 */
export type HandMotion = "pop" | "wave" | "beat" | "shake";

export interface HandCue {
  id: HandId;
  motion?: HandMotion;
  /** delay after the cue starts, seconds */
  delaySec?: number;
}

/** jump: hop up; shake: no-no head shake; nod: yes nod; tilt: curious tilt;
 *  squash: squash & stretch punch; recoil: jolt back (shock) */
export type ReactionKind = "jump" | "shake" | "nod" | "tilt" | "squash" | "recoil";

export type EmoteKind =
  | "sweat"
  | "anger"
  | "sparkles"
  | "question"
  | "exclaim"
  | "blush"
  | "idea"
  | "hearts"
  | "shock"
  | "zzz"
  | "music";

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
    }
  | {
      /**
       * A messy pile of photos / sticky notes tossed in one by one, that snaps
       * into a neat grid all at once at `snapAtSec`.
       */
      kind: "scatter";
      title?: string;
      items: ScatterItem[];
      /** when each item lands in the pile (seconds from scene start) */
      itemsAtSec?: number[];
      snapAtSec: number;
      columns?: number;
    };

export interface ScatterItem {
  /** caption / sticky-note text */
  label?: string;
  /** image under 3-assets/, e.g. "images/poses/08_wave_outro.png" */
  src?: string;
  /** big glyph instead of an image (emoji-free: short latin/arabic text) */
  glyph?: string;
  tone?: "cream" | "gold" | "dark";
}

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
  /**
   * Special decoration behind the headline:
   *  salawat: slow golden rosette, light rays and rising sparks (a calm beat)
   */
  ornament?: "salawat";
  /** when the ornament's calligraphy line appears, seconds from scene start */
  ornamentRevealSec?: number;
  /** Headline font override for this scene */
  headlineFont?: "calligraphy";
  /** Punchline hits: camera shake + flash (+ an "impact" SFX added automatically) */
  impacts?: { atSec: number; strength?: number }[];
  /** Turns this beat into the closing "follow me" card */
  endCard?: { cta: string; note?: string };
}

export interface AudioEnvelope {
  fps: number;
  /** Loudness per video frame, 0..1 */
  values: number[];
}

export interface ReelTimeline {
  fps: number;
  /** Voice master, path inside 3-assets/, e.g. "voice/01-first-study-day.mp3" */
  audio?: string;
  /** Voice loudness per frame for lip-flap / head bob (scripts/audio-envelope.mjs) */
  envelope?: AudioEnvelope;
  /** Optional rhythmic bed (kick/shaker loop) under the voice, staticFile path */
  bed?: { src: string; volume?: number };
  /** Hook banner over the first seconds (screen space, above everything) */
  hookBanner?: { text: string; highlight?: string; untilSec: number };
  /** Turn off the automatic reaction / emote / hand / transition SFX */
  autoSfx?: boolean;
  scenes: SceneSpec[];
}
