import type { ReelTimeline } from "../../types/timeline";
import envelope from "../envelopes/00-intro-reel.json";

/**
 * Episode 00 · intro reel — word-synced from 1-episodes/00-intro-reel/data/words.txt (faster-whisper).
 * Every `atSec` is the spoken time of that word relative to the scene start.
 */
export const introReelTimeline: ReelTimeline = {
  fps: 30,
  audio: "voice/00-intro-reel.mp3",
  envelope,
  bed: { src: "sounds/beds/bed_90bpm.wav", volume: 0.8 },
  hookBanner: { text: "قبل الجيش بـ 5 أسابيع… مين أنا؟", highlight: "5 أسابيع", untilSec: 2.2 },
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
        { offsetSec: 0.0, pose: "01_welcome_smile", react: "jump", emote: "sparkles" },
        { offsetSec: 1.9, pose: "33_talking_enthusiastic", hands: [{ id: "wave_R_08", motion: "wave" }] },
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
        { offsetSec: 0.0, pose: "03_curious_thinking", react: "tilt", emote: "question" },
        { offsetSec: 1.95, pose: "27_shrug_idk", react: "squash" },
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
        { offsetSec: 0.0, pose: "02_explain_finger_up", react: "nod" },
        { offsetSec: 1.45, pose: "34_calm_neutral_smile", emote: "blush" },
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
        { offsetSec: 0.0, pose: "06_skeptical_stop", react: "recoil" },
        { offsetSec: 2.7, pose: "22_squinting_suspicious", react: "tilt", emote: "question" },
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
      // the hype words get tossed on the table as messy sticky notes, then
      // "وكل الكلام الجميل ده" tidies them into a neat grid in one go
      uiCard: {
        kind: "scatter",
        items: [
          { glyph: "AI", label: "ذكاء اصطناعي", tone: "gold" },
          { glyph: "MCP", label: "بروتوكول", tone: "cream" },
          { glyph: "Tools", label: "أدوات", tone: "dark" },
          { glyph: "{ }", label: "Programming", tone: "cream" },
          { glyph: "Aa", label: "Languages", tone: "gold" },
        ],
        itemsAtSec: [1.56, 2.12, 3.08, 3.98, 5.28],
        snapAtSec: 6.56,
        columns: 3,
      },
      poses: [
        { offsetSec: 0.0, pose: "36_rolling_eyes_sarcastic" },
        { offsetSec: 1.5, pose: "07_point_side_ui", react: "squash" },
        { offsetSec: 5.75, pose: "21_side_glance_smirk", emote: "sparkles" },
      ],
      mascotSide: "left",
      doodles: [
        { kind: "arrow", x: 900, y: 1150, scale: 0.9, rotationDeg: 160, color: "gold", delayFrames: 50 },
      ],
      sfx: [
        { name: "paper_rustle", offsetSec: 0.0, volume: 0.16 },
        { name: "paper_rustle", offsetSec: 1.56, volume: 0.16 },
        { name: "paper_rustle", offsetSec: 2.12, volume: 0.14 },
        { name: "paper_rustle", offsetSec: 3.08, volume: 0.14 },
        { name: "paper_rustle", offsetSec: 3.98, volume: 0.14 },
        { name: "paper_rustle", offsetSec: 5.28, volume: 0.14 },
        { name: "whip_whoosh", offsetSec: 6.5, volume: 0.18 },
        { name: "snap", offsetSec: 6.66, volume: 0.18 },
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
        { name: "snap", offsetSec: 0.27, volume: 0.22 },
      ],
      impacts: [{ atSec: 0.11, strength: 1 }],
    },
    {
      id: "05-military-reveal",
      startSec: 23.6,
      endSec: 29.25,
      transition: "whipZoom",
      headline: [
        { text: "فاضل", atSec: 1.92 },
        { text: "5 أسابيع!", highlight: true, atSec: 2.38 },
      ],
      uiCard: {
        kind: "stat",
        metric: "5",
        label: "أسابيع على الخدمة العسكرية",
        sublabel: "في مصر — والحمد لله",
      },
      poses: [
        { offsetSec: 0.0, pose: "34_calm_neutral_smile" },
        { offsetSec: 1.9, pose: "24_nervous_sweat", react: "recoil", emote: "shock" },
        { offsetSec: 4.3, pose: "28_facepalm", react: "nod", emote: "sweat" },
      ],
      mascotSide: "right",
      doodles: [
        { kind: "sparkle", x: 110, y: 640, scale: 0.85, color: "gold", delayFrames: 76 },
      ],
      sfx: [
        { name: "whip_whoosh", offsetSec: -0.15, volume: 0.2 },
        { name: "ui_click", offsetSec: 0.4, volume: 0.18 },
      ],
      impacts: [{ atSec: 2.38, strength: 0.55 }],
    },
    {
      id: "06a-daily-content",
      startSec: 29.25,
      endSec: 33.1,
      transition: "paperTear",
      headline: [
        { text: "أعمل", atSec: 1.49 },
        { text: "محتوى", atSec: 1.87 },
        { text: "يوميات", highlight: true, atSec: 3.05 },
      ],
      poses: [
        { offsetSec: 0.0, pose: "34_calm_neutral_smile", hands: [{ id: "open_palm_R_01", motion: "beat" }] },
        { offsetSec: 1.5, pose: "15_writing_notes", react: "nod" },
      ],
      doodles: [
        { kind: "underline", x: 300, y: 470, scale: 1.1, color: "gold", delayFrames: 98 },
        { kind: "sparkle", x: 880, y: 250, scale: 0.9, color: "cream", delayFrames: 20 },
      ],
      sfx: [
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
        { offsetSec: 0.0, pose: "31_holding_coffee", emote: "music" },
        { offsetSec: 3.4, pose: "02_explain_finger_up", react: "squash" },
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
      transition: "inkWipe",
      headline: [
        { text: "محتوى", atSec: 0.34 },
        { text: "غريب", highlight: true, atSec: 0.7 },
        { text: "و" , atSec: 2.9 },
        { text: "جديد", highlight: true, atSec: 3.88 },
      ],
      subtext: "من غير قالب ثابت",
      poses: [
        { offsetSec: 0.0, pose: "13_confused_scratching", emote: "question" },
        { offsetSec: 2.2, pose: "29_aha_idea", react: "jump", emote: "idea" },
      ],
      doodles: [
        { kind: "question", x: 115, y: 250, scale: 0.95, rotationDeg: -10, color: "gold", delayFrames: 10 },
        { kind: "sparkle", x: 880, y: 250, scale: 0.9, color: "cream", delayFrames: 70 },
      ],
      sfx: [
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
        { offsetSec: 0.0, pose: "32_typing_fast", react: "nod" },
        { offsetSec: 5.1, pose: "27_shrug_idk", react: "squash", emote: "sweat" },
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
      transition: "paperTear",
      headline: [
        { text: "هشارك", atSec: 0.43 },
        { text: "يومياتي", highlight: true, atSec: 0.93 },
      ],
      // diary snapshots tossed in a pile, then laid out neatly
      uiCard: {
        kind: "scatter",
        items: [
          { src: "images/poses/31_holding_coffee.png", label: "قهوة الصبح" },
          { src: "images/poses/15_writing_notes.png", label: "مذاكرة" },
          { src: "images/poses/32_typing_fast.png", label: "كود" },
          { src: "images/poses/29_aha_idea.png", label: "فكرة جديدة" },
          { src: "images/poses/12_holding_phone.png", label: "أتابع" },
          { src: "images/poses/23_laughing_eyes_closed.png", label: "ضحك" },
        ],
        itemsAtSec: [0.45, 0.62, 0.79, 0.96, 1.13, 1.3],
        snapAtSec: 1.95,
        columns: 3,
      },
      mascotSide: "right",
      poses: [
        { offsetSec: 0.0, pose: "12_holding_phone" },
        { offsetSec: 1.95, pose: "34_calm_neutral_smile", react: "nod", hands: [{ id: "thumbs_up_R_11", motion: "pop" }] },
      ],
      sfx: [
        { name: "paper_rustle", offsetSec: 0.45, volume: 0.15 },
        { name: "paper_rustle", offsetSec: 0.79, volume: 0.13 },
        { name: "paper_rustle", offsetSec: 1.13, volume: 0.13 },
        { name: "whip_whoosh", offsetSec: 1.88, volume: 0.16 },
        { name: "subtle_pop", offsetSec: 2.0, volume: 0.18 },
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
        { offsetSec: 2.84, pose: "14_cool_ok_smirk", react: "squash", emote: "sparkles" },
      ],
      doodles: [
        { kind: "sparkle", x: 120, y: 255, scale: 0.95, color: "gold", delayFrames: 64 },
        { kind: "circle", x: 880, y: 250, scale: 0.85, color: "cream", delayFrames: 86 },
      ],
      sfx: [{ name: "chime_soft", offsetSec: 2.84, volume: 0.2 }],
    },
    {
      id: "09-comedy-punchline",
      impacts: [{ atSec: 1.68, strength: 0.8 }],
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
        { offsetSec: 2.45, pose: "23_laughing_eyes_closed", react: "squash" },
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
      // a calm beat: the master holds 0.4 s before and 2 s after the line
      // (holds in 1-episodes/00-intro-reel/data/audio.json)
      startSec: 57.65,
      endSec: 61.9,
      transition: "focusPull",
      ornament: "salawat",
      ornamentRevealSec: 2.45,
      headlineFont: "calligraphy",
      headline: [
        { text: "صلّ", atSec: 1.86 },
        { text: "على", atSec: 2.03 },
        { text: "النبي", highlight: true, atSec: 2.11 },
      ],
      subtext: "بس ما تنساش",
      autoBlink: false,
      poses: [
        { offsetSec: 0.0, pose: "10_shushing_secret" },
        { offsetSec: 1.86, pose: "34_calm_neutral_smile" },
        { offsetSec: 2.45, pose: "18_blink_smile", hands: [{ id: "finger_heart_R_40", motion: "pop", delaySec: 0.3 }] },
      ],
      sfx: [
        { name: "chime_soft", offsetSec: 1.86, volume: 0.2 },
        { name: "riser_short", offsetSec: 2.0, volume: 0.1 },
        { name: "chime_soft", offsetSec: 2.5, volume: 0.16 },
      ],
    },
    {
      id: "10b-cta",
      startSec: 61.9,
      endSec: 65.25,
      transition: "whipZoom",
      headline: [
        { text: "لايك", atSec: 0.86 },
        { text: "أو", atSec: 1.42 },
        { text: "Subscribe", mono: true, highlight: true, atSec: 1.72 },
      ],
      subtext: "على السريع",
      poses: [
        { offsetSec: 0.0, pose: "39_snap_fingers_smirk", react: "squash" },
        { offsetSec: 0.86, pose: "11_thumbs_up", react: "jump", emote: "sparkles" },
        { offsetSec: 2.3, pose: "30_pointing_down_cta", react: "nod" },
      ],
      doodles: [
        { kind: "dashArrow", x: 860, y: 1150, scale: 0.95, rotationDeg: 60, color: "gold", delayFrames: 70 },
      ],
      sfx: [
        { name: "whip_whoosh", offsetSec: -0.15, volume: 0.2 },
        { name: "snap", offsetSec: 0.0, volume: 0.2 },
        { name: "ui_click", offsetSec: 0.86, volume: 0.2 },
        { name: "subtle_pop", offsetSec: 1.72, volume: 0.2 },
      ],
    },
    {
      id: "11-outro",
      startSec: 65.25,
      endSec: 66.45,
      transition: "focusPull",
      headline: [
        { text: "تصبحوا", atSec: 0.05 },
        { text: "على", atSec: 0.39 },
        { text: "خير", highlight: true, atSec: 0.47 },
      ],
      poses: [{ offsetSec: 0.0, pose: "34_calm_neutral_smile", hands: [{ id: "wave_R_08", motion: "wave" }] }],
      doodles: [{ kind: "sparkle", x: 880, y: 250, scale: 0.9, color: "cream", delayFrames: 8 }],
      sfx: [{ name: "soft_whoosh", offsetSec: -0.1, volume: 0.16 }],
    },
    {
      // closing card after the voice ends (bed only)
      id: "12-follow",
      startSec: 66.45,
      endSec: 68.7,
      transition: "whipZoom",
      layout: "card",
      mascotSide: "right",
      headline: [
        { text: "اليوميات", atSec: 0.05 },
        { text: "لسه بادية", highlight: true, atSec: 0.3 },
      ],
      endCard: { cta: "تابعني", note: "عشان ما يفوتكش اللي جاي" },
      poses: [
        { offsetSec: 0.0, pose: "34_calm_neutral_smile", talk: false, hands: [{ id: "wave_R_08", motion: "wave" }] },
        { offsetSec: 1.1, pose: "23_laughing_eyes_closed", react: "jump", emote: "hearts" },
      ],
      sfx: [
        { name: "whip_whoosh", offsetSec: -0.15, volume: 0.18 },
        { name: "ui_click", offsetSec: 1.0, volume: 0.24 },
        { name: "chime_soft", offsetSec: 1.08, volume: 0.16 },
      ],
    },
  ],
};
