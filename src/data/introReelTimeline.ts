import type { ReelTimeline } from "../types/timeline";
import introEnvelope from "./envelopes/intro_reel.json";

/**
 * Intro reel — word-synced from tmp/intro_reel_words.json (faster-whisper).
 * Every `atSec` is the spoken time of that word relative to the scene start.
 */
export const introReelTimeline: ReelTimeline = {
  fps: 30,
  audio: "audio/intro_reel.mp3",
  envelope: introEnvelope,
  scenes: [
    {
      id: "01-greeting",
      startSec: 0.0,
      endSec: 4.15,
      transition: "spatialPan",
      headline: [
        { text: "صباح", atSec: 0.0 },
        { text: "أو", atSec: 0.66 },
        { text: "مساء", atSec: 1.1 },
        { text: "الخير", highlight: true, atSec: 1.58 },
      ],
      subtext: "حسب ما انتوا في زمانكم",
      poses: [
        { offsetSec: 0.0, pose: "01_welcome_smile" },
        { offsetSec: 1.9, pose: "33_talking_enthusiastic" },
      ],
      doodles: [
        { kind: "sparkle", x: 120, y: 250, scale: 0.95, color: "gold", delayFrames: 6 },
        { kind: "circle", x: 880, y: 240, scale: 0.85, color: "cream", delayFrames: 12 },
        { kind: "dashArrow", x: 860, y: 700, scale: 0.9, rotationDeg: 20, color: "cream", delayFrames: 40 },
      ],
      sfx: [
        { name: "subtle_pop", offsetSec: 0.0, volume: 0.2 },
        { name: "subtle_pop", offsetSec: 1.58, volume: 0.18 },
      ],
    },
    {
      id: "02-hook-99",
      startSec: 4.15,
      endSec: 7.1,
      transition: "whipZoom",
      headline: [
        { text: "99%", mono: true, highlight: true, atSec: 1.25 },
        { text: "ما", atSec: 2.17 },
        { text: "تعرفنيش", atSec: 2.29 },
      ],
      uiCard: {
        kind: "stat",
        metric: "99%",
        label: "ممكن ما تعرفنيش",
        sublabel: "وأهلاً بالـ 1% اللي عارفني",
      },
      poses: [
        { offsetSec: 0.0, pose: "03_curious_thinking" },
        { offsetSec: 1.95, pose: "27_shrug_idk" },
      ],
      doodles: [
        { kind: "question", x: 110, y: 250, scale: 1.0, rotationDeg: -10, color: "gold", delayFrames: 8 },
        { kind: "question", x: 900, y: 300, scale: 0.7, rotationDeg: 12, color: "cream", delayFrames: 16 },
      ],
      sfx: [
        { name: "whip_whoosh", offsetSec: -0.15, volume: 0.22 },
        { name: "ui_click", offsetSec: 0.45, volume: 0.2 },
        { name: "subtle_pop", offsetSec: 1.25, volume: 0.2 },
      ],
    },
    {
      id: "03-identity",
      startSec: 7.1,
      endSec: 10.05,
      transition: "focusPull",
      headline: [
        { text: "أنا", atSec: 0.64 },
        { text: "فارس", highlight: true, atSec: 0.78 },
        { text: "محمد", highlight: true, atSec: 1.02 },
      ],
      subtext: "خريج حاسبات ومعلومات",
      poses: [
        { offsetSec: 0.0, pose: "02_explain_finger_up" },
        { offsetSec: 1.45, pose: "34_calm_neutral_smile" },
      ],
      doodles: [
        { kind: "underline", x: 430, y: 560, scale: 1.25, color: "gold", delayFrames: 34 },
        { kind: "sparkle", x: 130, y: 720, scale: 0.8, color: "cream", delayFrames: 20 },
      ],
      sfx: [
        { name: "soft_whoosh", offsetSec: -0.1, volume: 0.18 },
        { name: "subtle_pop", offsetSec: 0.78, volume: 0.2 },
      ],
    },
    {
      id: "04a-twist-setup",
      startSec: 10.05,
      endSec: 15.2,
      transition: "spatialPan",
      panFrom: { x: 1, y: 0.35 },
      edgeBleedWord: "2026",
      headline: [
        { text: "مش", atSec: 0.51 },
        { text: "زي", atSec: 0.93 },
        { text: "ما", atSec: 1.11 },
        { text: "توقعت!", highlight: true, atSec: 1.21 },
      ],
      subtext: "خريج حاسبات في 2026؟",
      poses: [
        { offsetSec: 0.0, pose: "06_skeptical_stop" },
        { offsetSec: 2.7, pose: "22_squinting_suspicious" },
      ],
      doodles: [
        { kind: "question", x: 880, y: 760, scale: 0.95, rotationDeg: 10, color: "cream", delayFrames: 30 },
        { kind: "grid", x: 120, y: 760, scale: 0.85, rotationDeg: -8, color: "cream", delayFrames: 40 },
      ],
      sfx: [
        { name: "soft_whoosh", offsetSec: -0.15, volume: 0.2 },
        { name: "subtle_pop", offsetSec: 1.21, volume: 0.18 },
      ],
    },
    {
      id: "04b-buzzwords",
      startSec: 15.2,
      endSec: 22.75,
      transition: "focusPull",
      headline: [
        { text: "يطلع", atSec: 0.08 },
        { text: "يقولك", highlight: true, atSec: 0.68 },
      ],
      uiCard: {
        kind: "list",
        title: "2026-tech-hype.ts",
        items: ["AI", "MCP", "Tools", "Programming", "Languages"],
        itemsAtSec: [1.56, 2.12, 3.08, 3.98, 5.28],
      },
      poses: [
        { offsetSec: 0.0, pose: "36_rolling_eyes_sarcastic" },
        { offsetSec: 1.5, pose: "07_point_side_ui" },
        { offsetSec: 5.75, pose: "21_side_glance_smirk" },
      ],
      mascotSide: "left",
      doodles: [
        { kind: "arrow", x: 900, y: 1150, scale: 0.9, rotationDeg: 160, color: "gold", delayFrames: 50 },
      ],
      sfx: [
        { name: "paper_rustle", offsetSec: 0.0, volume: 0.16 },
        { name: "ui_click", offsetSec: 1.56, volume: 0.18 },
        { name: "ui_click", offsetSec: 2.12, volume: 0.16 },
        { name: "ui_click", offsetSec: 3.08, volume: 0.16 },
        { name: "ui_click", offsetSec: 3.98, volume: 0.16 },
        { name: "ui_click", offsetSec: 5.28, volume: 0.16 },
      ],
    },
    {
      id: "04c-nope",
      startSec: 22.75,
      endSec: 23.6,
      transition: "fullScreenTypo",
      edgeBleedWord: "خالص",
      headline: [
        { text: "لأ", atSec: 0.11 },
        { text: "خالص!", highlight: true, atSec: 0.27, kashida: { index: 3, count: 5, durationSec: 0.45 } },
      ],
      doodles: [
        { kind: "burst", x: 830, y: 640, scale: 1.2, color: "gold", delayFrames: 6 },
        { kind: "burst", x: 200, y: 1200, scale: 1.0, rotationDeg: 180, color: "cream", delayFrames: 9 },
      ],
      sfx: [
        { name: "whip_whoosh", offsetSec: -0.1, volume: 0.24 },
        { name: "subtle_pop", offsetSec: 0.27, volume: 0.22 },
      ],
    },
    {
      id: "05-military-reveal",
      startSec: 23.6,
      endSec: 29.25,
      transition: "whipZoom",
      headline: [
        { text: "فاضل", atSec: 1.92 },
        { text: "5", highlight: true, atSec: 2.38 },
        { text: "أسابيع!", highlight: true, atSec: 2.74 },
      ],
      uiCard: {
        kind: "stat",
        metric: "5",
        label: "أسابيع على الخدمة العسكرية",
        sublabel: "في مصر — والحمد لله",
      },
      poses: [
        { offsetSec: 0.0, pose: "34_calm_neutral_smile" },
        { offsetSec: 1.9, pose: "24_nervous_sweat" },
        { offsetSec: 4.3, pose: "28_facepalm" },
      ],
      mascotSide: "right",
      doodles: [
        { kind: "circle", x: 540, y: 300, scale: 1.5, color: "gold", delayFrames: 80 },
      ],
      sfx: [
        { name: "whip_whoosh", offsetSec: -0.15, volume: 0.2 },
        { name: "ui_click", offsetSec: 0.4, volume: 0.18 },
        { name: "subtle_pop", offsetSec: 2.38, volume: 0.22 },
      ],
    },
    {
      id: "06a-daily-content",
      startSec: 29.25,
      endSec: 33.1,
      transition: "spatialPan",
      panFrom: { x: -1, y: 0.5 },
      headline: [
        { text: "أعمل", atSec: 1.49 },
        { text: "محتوى", atSec: 1.87 },
        { text: "يوميات", highlight: true, atSec: 3.05 },
      ],
      poses: [
        { offsetSec: 0.0, pose: "34_calm_neutral_smile" },
        { offsetSec: 1.5, pose: "15_writing_notes" },
      ],
      doodles: [
        { kind: "underline", x: 300, y: 470, scale: 1.1, color: "gold", delayFrames: 98 },
        { kind: "sparkle", x: 880, y: 250, scale: 0.9, color: "cream", delayFrames: 20 },
      ],
      sfx: [
        { name: "soft_whoosh", offsetSec: -0.15, volume: 0.2 },
        { name: "paper_rustle", offsetSec: 1.5, volume: 0.16 },
        { name: "subtle_pop", offsetSec: 3.05, volume: 0.2 },
      ],
    },
    {
      id: "06b-study-log",
      startSec: 33.1,
      endSec: 38.4,
      transition: "focusPull",
      headline: [
        { text: "مذاكرة", atSec: 1.8 },
        { text: "ومتابعة", highlight: true, atSec: 2.92 },
      ],
      subtext: "قبل ما أقدّم على الخدمة",
      uiCard: {
        kind: "code",
        title: "daily-log.md",
        command: "cat today-study-notes.md",
        outputLine: "✓ tracking what I learn before service",
      },
      poses: [
        { offsetSec: 0.0, pose: "31_holding_coffee" },
        { offsetSec: 3.4, pose: "02_explain_finger_up" },
      ],
      mascotSide: "right",
      sfx: [
        { name: "soft_whoosh", offsetSec: -0.1, volume: 0.16 },
        { name: "ui_click", offsetSec: 0.4, volume: 0.18 },
      ],
    },
    {
      id: "07a-new-content",
      startSec: 38.4,
      endSec: 42.6,
      transition: "spatialPan",
      panFrom: { x: 0.4, y: 1 },
      headline: [
        { text: "محتوى", atSec: 0.34 },
        { text: "غريب", highlight: true, atSec: 0.7 },
        { text: "و" , atSec: 2.9 },
        { text: "جديد", highlight: true, atSec: 3.88 },
      ],
      subtext: "من غير قالب ثابت",
      poses: [
        { offsetSec: 0.0, pose: "13_confused_scratching" },
        { offsetSec: 2.2, pose: "29_aha_idea" },
      ],
      doodles: [
        { kind: "question", x: 115, y: 250, scale: 0.95, rotationDeg: -10, color: "gold", delayFrames: 10 },
        { kind: "sparkle", x: 880, y: 250, scale: 0.9, color: "cream", delayFrames: 70 },
      ],
      sfx: [
        { name: "soft_whoosh", offsetSec: -0.15, volume: 0.2 },
        { name: "subtle_pop", offsetSec: 0.7, volume: 0.18 },
        { name: "chime_soft", offsetSec: 2.2, volume: 0.16 },
      ],
    },
    {
      id: "07b-langs-tools",
      startSec: 42.6,
      endSec: 48.25,
      transition: "focusPull",
      headline: [
        { text: "لغات", atSec: 0.84 },
        { text: "برمجة", atSec: 1.06 },
        { text: "و", atSec: 3.3 },
        { text: "Tools", mono: true, highlight: true, atSec: 3.64 },
      ],
      uiCard: {
        kind: "compare",
        leftLabel: "Programming",
        leftValue: "لغات لسه فاتحة",
        rightLabel: "New Tools",
        rightValue: "أدوات لسه نازلة",
      },
      poses: [
        { offsetSec: 0.0, pose: "32_typing_fast" },
        { offsetSec: 5.1, pose: "27_shrug_idk" },
      ],
      mascotSide: "left",
      sfx: [
        { name: "ui_click", offsetSec: 0.4, volume: 0.18 },
        { name: "subtle_pop", offsetSec: 3.64, volume: 0.2 },
      ],
    },
    {
      id: "08a-share-logs",
      startSec: 48.25,
      endSec: 51.3,
      transition: "whipZoom",
      headline: [
        { text: "هشارك", atSec: 0.43 },
        { text: "يومياتي", highlight: true, atSec: 0.93 },
      ],
      subtext: "اللي بذاكره وبتابعه",
      poses: [
        { offsetSec: 0.0, pose: "12_holding_phone" },
        { offsetSec: 1.5, pose: "34_calm_neutral_smile" },
      ],
      doodles: [
        { kind: "heart", x: 870, y: 260, scale: 0.7, color: "gold", delayFrames: 30 },
      ],
      sfx: [
        { name: "whip_whoosh", offsetSec: -0.15, volume: 0.2 },
        { name: "subtle_pop", offsetSec: 0.93, volume: 0.18 },
      ],
    },
    {
      id: "08b-useful",
      startSec: 51.3,
      endSec: 54.6,
      transition: "focusPull",
      headline: [
        { text: "نفع", atSec: 2.06 },
        { text: "أو", atSec: 2.72 },
        { text: "فايدة", highlight: true, atSec: 2.84 },
        { text: "ليك", highlight: true, atSec: 3.16 },
      ],
      poses: [
        { offsetSec: 0.0, pose: "05_wink_stylus" },
        { offsetSec: 2.84, pose: "14_cool_ok_smirk" },
      ],
      doodles: [
        { kind: "sparkle", x: 120, y: 255, scale: 0.95, color: "gold", delayFrames: 64 },
        { kind: "circle", x: 880, y: 250, scale: 0.85, color: "cream", delayFrames: 86 },
      ],
      sfx: [{ name: "chime_soft", offsetSec: 2.84, volume: 0.2 }],
    },
    {
      id: "09-comedy-punchline",
      startSec: 54.6,
      endSec: 57.65,
      transition: "whipZoom",
      edgeBleedWord: "ولا حاجة",
      headline: [
        { text: "مش", atSec: 1.5 },
        { text: "هتستفاد", highlight: true, atSec: 1.68, kashida: { index: 4, count: 5, durationSec: 0.6 } },
        { text: "أي", atSec: 2.0 },
        { text: "حاجة!", atSec: 2.12 },
      ],
      poses: [
        { offsetSec: 0.0, pose: "34_calm_neutral_smile" },
        { offsetSec: 1.5, pose: "21_side_glance_smirk" },
        { offsetSec: 2.45, pose: "23_laughing_eyes_closed" },
      ],
      doodles: [
        { kind: "burst", x: 870, y: 260, scale: 0.95, color: "gold", delayFrames: 64 },
      ],
      sfx: [
        { name: "whip_whoosh", offsetSec: -0.15, volume: 0.2 },
        { name: "subtle_pop", offsetSec: 2.45, volume: 0.2 },
      ],
    },
    {
      id: "10a-salawat",
      startSec: 57.65,
      endSec: 59.5,
      transition: "focusPull",
      headline: [
        { text: "صلّ", atSec: 1.29 },
        { text: "على", atSec: 1.63 },
        { text: "النبي ﷺ", highlight: true, atSec: 1.71 },
      ],
      subtext: "بس ما تنساش",
      poses: [
        { offsetSec: 0.0, pose: "10_shushing_secret" },
        { offsetSec: 1.29, pose: "40_finger_heart_cta" },
      ],
      doodles: [
        { kind: "sparkle", x: 120, y: 260, scale: 0.95, color: "gold", delayFrames: 40 },
        { kind: "heart", x: 880, y: 250, scale: 0.75, color: "cream", delayFrames: 46 },
      ],
      sfx: [{ name: "chime_soft", offsetSec: 1.29, volume: 0.22 }],
    },
    {
      id: "10b-cta",
      startSec: 59.5,
      endSec: 62.85,
      transition: "whipZoom",
      headline: [
        { text: "لايك", atSec: 0.86 },
        { text: "أو", atSec: 1.42 },
        { text: "Subscribe", mono: true, highlight: true, atSec: 1.72 },
      ],
      subtext: "على السريع",
      poses: [
        { offsetSec: 0.0, pose: "39_snap_fingers_smirk" },
        { offsetSec: 0.86, pose: "11_thumbs_up" },
        { offsetSec: 2.3, pose: "30_pointing_down_cta" },
      ],
      doodles: [
        { kind: "dashArrow", x: 860, y: 1150, scale: 0.95, rotationDeg: 60, color: "gold", delayFrames: 70 },
      ],
      sfx: [
        { name: "whip_whoosh", offsetSec: -0.15, volume: 0.2 },
        { name: "ui_click", offsetSec: 0.86, volume: 0.2 },
        { name: "subtle_pop", offsetSec: 1.72, volume: 0.2 },
      ],
    },
    {
      id: "11-outro",
      startSec: 62.85,
      endSec: 64.05,
      transition: "focusPull",
      headline: [
        { text: "تصبحوا", atSec: 0.05 },
        { text: "على", atSec: 0.39 },
        { text: "خير", highlight: true, atSec: 0.47 },
      ],
      poses: [{ offsetSec: 0.0, pose: "08_wave_outro" }],
      doodles: [{ kind: "sparkle", x: 880, y: 250, scale: 0.9, color: "cream", delayFrames: 8 }],
      sfx: [{ name: "soft_whoosh", offsetSec: -0.1, volume: 0.16 }],
    },
  ],
};
