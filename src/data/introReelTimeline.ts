import type { ReelTimeline } from "../types/timeline";

export const introReelTimeline: ReelTimeline = {
  fps: 30,
  audio: "audio/intro_reel.mp3",
  scenes: [
    {
      id: "01-greeting",
      startSec: 0.0,
      endSec: 4.1,
      transition: "spatialPan",
      panFrom: { x: 0, y: 110 },
      headline: [
        { text: "صباح" },
        { text: "أو" },
        { text: "مساء" },
        { text: "الخير", highlight: true },
      ],
      poses: [
        { offsetSec: 0.0, pose: "01_welcome_smile" },
        { offsetSec: 2.0, pose: "33_talking_enthusiastic" },
      ],
      doodles: [
        { kind: "sparkle", x: 115, y: 260, scale: 0.95, color: "gold", delayFrames: 6 },
        { kind: "circle", x: 865, y: 245, scale: 0.85, color: "cream", delayFrames: 12 },
      ],
      sfx: [
        { name: "soft_whoosh", offsetSec: 0.0, volume: 0.18 },
        { name: "subtle_pop", offsetSec: 0.85, volume: 0.2 },
      ],
    },
    {
      id: "02-hook-99",
      startSec: 4.1,
      endSec: 7.15,
      transition: "whipZoom",
      headline: [
        { text: "99%", mono: true, highlight: true },
        { text: "ما" },
        { text: "تعرفنيش" },
      ],
      uiCard: {
        kind: "stat",
        metric: "99%",
        label: "ممكن ما تعرفنيش",
        sublabel: "وأهلاً بالـ 1% اللي عارفني",
      },
      poses: [
        { offsetSec: 0.0, pose: "27_shrug_idk" },
        { offsetSec: 1.6, pose: "21_side_glance_smirk" },
      ],
      doodles: [
        { kind: "question", x: 110, y: 255, scale: 1.0, rotationDeg: -10, color: "gold", delayFrames: 8 },
      ],
      sfx: [
        { name: "whip_whoosh", offsetSec: 0.0, volume: 0.21 },
        { name: "subtle_pop", offsetSec: 0.9, volume: 0.2 },
      ],
    },
    {
      id: "03-identity",
      startSec: 7.15,
      endSec: 10.0,
      transition: "focusPull",
      headline: [
        { text: "أنا" },
        { text: "فارس", highlight: true },
        { text: "محمد", highlight: true },
      ],
      subtext: "خريج حاسبات ومعلومات",
      poses: [
        { offsetSec: 0.0, pose: "02_explain_finger_up" },
        { offsetSec: 1.5, pose: "34_calm_neutral_smile" },
      ],
      doodles: [
        { kind: "underline", x: 360, y: 545, scale: 1.0, color: "gold", delayFrames: 10 },
        { kind: "arrow", x: 135, y: 780, scale: 0.9, rotationDeg: -15, color: "cream", delayFrames: 14 },
      ],
      sfx: [
        { name: "soft_whoosh", offsetSec: 0.0, volume: 0.18 },
        { name: "ui_click", offsetSec: 0.55, volume: 0.19 },
      ],
    },
    {
      id: "04a-twist-setup",
      startSec: 10.0,
      endSec: 15.6,
      transition: "spatialPan",
      panFrom: { x: 220, y: -60 },
      edgeBleedWord: "2026",
      headline: [
        { text: "مش" },
        { text: "زي" },
        { text: "ما" },
        { text: "توقعت!", highlight: true },
      ],
      subtext: "خريج حاسبات في 2026؟",
      poses: [
        { offsetSec: 0.0, pose: "06_skeptical_stop" },
        { offsetSec: 2.6, pose: "22_squinting_suspicious" },
      ],
      doodles: [
        { kind: "question", x: 860, y: 245, scale: 0.95, rotationDeg: 10, color: "cream", delayFrames: 8 },
        { kind: "grid", x: 115, y: 790, scale: 0.85, rotationDeg: -8, color: "cream", delayFrames: 14 },
      ],
      sfx: [
        { name: "soft_whoosh", offsetSec: 0.0, volume: 0.18 },
        { name: "subtle_pop", offsetSec: 2.6, volume: 0.19 },
      ],
    },
    {
      id: "04b-buzzwords",
      startSec: 15.6,
      endSec: 22.8,
      transition: "focusPull",
      headline: [
        { text: "مش" },
        { text: "محتوى" },
        { text: "AI", mono: true, highlight: true },
        { text: "تقليدي" },
      ],
      uiCard: {
        kind: "code",
        title: "2026-tech-hype.ts",
        command: "AI • MCP • Tools • Programming",
        outputLine: "// + Languages & every shiny trend...",
      },
      poses: [
        { offsetSec: 0.0, pose: "36_rolling_eyes_sarcastic" },
        { offsetSec: 2.0, pose: "07_point_side_ui" },
        { offsetSec: 5.0, pose: "21_side_glance_smirk" },
      ],
      doodles: [
        { kind: "arrow", x: 130, y: 690, scale: 0.95, rotationDeg: -14, color: "gold", delayFrames: 12 },
        { kind: "grid", x: 870, y: 170, scale: 0.85, rotationDeg: 6, color: "cream", delayFrames: 14 },
      ],
      sfx: [
        { name: "paper_rustle", offsetSec: 0.0, volume: 0.16 },
        { name: "ui_click", offsetSec: 0.35, volume: 0.2 },
        { name: "subtle_pop", offsetSec: 2.0, volume: 0.19 },
      ],
    },
    {
      id: "04c-nope",
      startSec: 22.8,
      endSec: 23.6,
      transition: "fullScreenTypo",
      edgeBleedWord: "خالص",
      headline: [
        { text: "لأ" },
        {
          text: "خالص!",
          highlight: true,
          kashida: { index: 3, count: 6 },
        },
      ],
      doodles: [
        { kind: "burst", x: 785, y: 760, scale: 1.05, color: "gold", delayFrames: 4 },
        { kind: "underline", x: 335, y: 1020, scale: 1.15, color: "cream", delayFrames: 8 },
      ],
      sfx: [{ name: "whip_whoosh", offsetSec: 0.0, volume: 0.22 }],
    },
    {
      id: "05-military-reveal",
      startSec: 23.6,
      endSec: 28.9,
      transition: "whipZoom",
      headline: [
        { text: "فاضل" },
        { text: "5", highlight: true },
        { text: "أسابيع!", highlight: true },
      ],
      uiCard: {
        kind: "stat",
        metric: "5W",
        label: "التقديم للخدمة العسكرية",
        sublabel: "في مصر — ولله الحمد",
      },
      poses: [
        { offsetSec: 0.0, pose: "24_nervous_sweat" },
        { offsetSec: 2.4, pose: "28_facepalm" },
      ],
      doodles: [
        { kind: "sparkle", x: 120, y: 260, scale: 0.95, color: "gold", delayFrames: 8 },
        { kind: "circle", x: 865, y: 245, scale: 0.85, color: "cream", delayFrames: 12 },
      ],
      sfx: [
        { name: "subtle_pop", offsetSec: 0.0, volume: 0.21 },
        { name: "soft_whoosh", offsetSec: 2.4, volume: 0.18 },
      ],
    },
    {
      id: "06-daily-logs",
      startSec: 28.9,
      endSec: 38.5,
      transition: "focusPull",
      headline: [
        { text: "يوميات", highlight: true },
        { text: "مذاكرة" },
        { text: "ومتابعة" },
      ],
      uiCard: {
        kind: "code",
        title: "daily-log.md",
        command: "cat today-study-notes.md",
        outputLine: "✓ tracking what I learn before service",
      },
      poses: [
        { offsetSec: 0.0, pose: "15_writing_notes" },
        { offsetSec: 3.8, pose: "31_holding_coffee" },
        { offsetSec: 7.0, pose: "02_explain_finger_up" },
      ],
      doodles: [
        { kind: "underline", x: 360, y: 345, scale: 1.0, color: "gold", delayFrames: 10 },
        { kind: "grid", x: 870, y: 170, scale: 0.85, rotationDeg: 8, color: "cream", delayFrames: 14 },
      ],
      sfx: [
        { name: "paper_rustle", offsetSec: 0.0, volume: 0.17 },
        { name: "ui_click", offsetSec: 0.35, volume: 0.2 },
        { name: "subtle_pop", offsetSec: 3.8, volume: 0.18 },
      ],
    },
    {
      id: "07a-new-content",
      startSec: 38.5,
      endSec: 42.75,
      transition: "spatialPan",
      panFrom: { x: -200, y: 90 },
      headline: [
        { text: "محتوى" },
        { text: "غريب", highlight: true },
        { text: "و" },
        { text: "جديد", highlight: true },
      ],
      subtext: "تجارب وأفكار من غير قالب ثابت",
      poses: [
        { offsetSec: 0.0, pose: "13_confused_scratching" },
        { offsetSec: 2.2, pose: "29_aha_idea" },
      ],
      doodles: [
        { kind: "question", x: 115, y: 260, scale: 0.95, rotationDeg: -10, color: "gold", delayFrames: 8 },
        { kind: "sparkle", x: 865, y: 245, scale: 0.9, color: "cream", delayFrames: 12 },
      ],
      sfx: [
        { name: "soft_whoosh", offsetSec: 0.0, volume: 0.18 },
        { name: "subtle_pop", offsetSec: 2.2, volume: 0.2 },
      ],
    },
    {
      id: "07b-langs-tools",
      startSec: 42.75,
      endSec: 48.4,
      transition: "focusPull",
      headline: [
        { text: "لغات" },
        { text: "برمجة" },
        { text: "و" },
        { text: "Tools", mono: true, highlight: true },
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
        { offsetSec: 5.05, pose: "27_shrug_idk" },
      ],
      doodles: [
        { kind: "arrow", x: 145, y: 795, scale: 0.9, rotationDeg: -12, color: "gold", delayFrames: 10 },
      ],
      sfx: [
        { name: "soft_whoosh", offsetSec: 0.0, volume: 0.18 },
        { name: "ui_click", offsetSec: 0.35, volume: 0.19 },
        { name: "subtle_pop", offsetSec: 5.05, volume: 0.2 },
      ],
    },
    {
      id: "08-useful-value",
      startSec: 48.4,
      endSec: 55.15,
      transition: "spatialPan",
      panFrom: { x: 180, y: 100 },
      headline: [
        { text: "اللي" },
        { text: "ليه" },
        { text: "فايدة", highlight: true },
        { text: "ليك", highlight: true },
      ],
      subtext: "يومياتي واللي أذاكره وأتابعه",
      poses: [
        { offsetSec: 0.0, pose: "05_wink_stylus" },
        { offsetSec: 3.2, pose: "29_aha_idea" },
        { offsetSec: 5.4, pose: "34_calm_neutral_smile" },
      ],
      doodles: [
        { kind: "sparkle", x: 120, y: 265, scale: 0.95, color: "gold", delayFrames: 8 },
        { kind: "circle", x: 865, y: 245, scale: 0.85, color: "cream", delayFrames: 14 },
      ],
      sfx: [
        { name: "soft_whoosh", offsetSec: 0.0, volume: 0.18 },
        { name: "chime_soft", offsetSec: 3.2, volume: 0.2 },
      ],
    },
    {
      id: "09-comedy-punchline",
      startSec: 55.15,
      endSec: 57.8,
      transition: "whipZoom",
      edgeBleedWord: "ممكن",
      headline: [
        { text: "ممكن" },
        { text: "ما" },
        {
          text: "تستفادش",
          highlight: true,
          kashida: { index: 3, count: 6 },
        },
        { text: "حاجة!" },
      ],
      poses: [
        { offsetSec: 0.0, pose: "23_laughing_eyes_closed" },
        { offsetSec: 1.55, pose: "19_deadpan_neutral" },
      ],
      doodles: [
        { kind: "burst", x: 845, y: 255, scale: 0.95, color: "gold", delayFrames: 6 },
        { kind: "underline", x: 365, y: 595, scale: 1.05, color: "gold", delayFrames: 10 },
      ],
      sfx: [
        { name: "whip_whoosh", offsetSec: 0.0, volume: 0.21 },
        { name: "subtle_pop", offsetSec: 1.55, volume: 0.19 },
      ],
    },
    {
      id: "10a-salawat",
      startSec: 57.8,
      endSec: 59.65,
      transition: "focusPull",
      headline: [
        { text: "صلّ" },
        { text: "على" },
        { text: "النبي", highlight: true },
      ],
      subtext: "بس ما تنساش",
      poses: [{ offsetSec: 0.0, pose: "40_finger_heart_cta" }],
      doodles: [
        { kind: "sparkle", x: 120, y: 265, scale: 0.95, color: "gold", delayFrames: 6 },
        { kind: "sparkle", x: 865, y: 245, scale: 0.85, color: "cream", delayFrames: 10 },
      ],
      sfx: [{ name: "chime_soft", offsetSec: 0.05, volume: 0.22 }],
    },
    {
      id: "10b-cta",
      startSec: 59.65,
      endSec: 62.95,
      transition: "whipZoom",
      headline: [
        { text: "لايك" },
        { text: "و" },
        { text: "Subscribe", mono: true, highlight: true },
        { text: "على" },
        { text: "السريع" },
      ],
      poses: [
        { offsetSec: 0.0, pose: "39_snap_fingers_smirk" },
        { offsetSec: 1.65, pose: "11_thumbs_up" },
      ],
      doodles: [
        { kind: "arrow", x: 140, y: 785, scale: 0.95, rotationDeg: -14, color: "gold", delayFrames: 8 },
        { kind: "burst", x: 850, y: 260, scale: 0.95, color: "gold", delayFrames: 12 },
      ],
      sfx: [
        { name: "ui_click", offsetSec: 0.0, volume: 0.21 },
        { name: "subtle_pop", offsetSec: 1.65, volume: 0.2 },
      ],
    },
    {
      id: "11-outro",
      startSec: 62.95,
      endSec: 64.05,
      transition: "focusPull",
      headline: [
        { text: "تصبحوا" },
        { text: "على" },
        { text: "خير", highlight: true },
      ],
      poses: [{ offsetSec: 0.0, pose: "08_wave_outro" }],
      doodles: [
        { kind: "sparkle", x: 865, y: 250, scale: 0.9, color: "cream", delayFrames: 5 },
      ],
      sfx: [{ name: "soft_whoosh", offsetSec: 0.0, volume: 0.16 }],
    },
  ],
};
