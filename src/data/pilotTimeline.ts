import type { ReelTimeline } from "../types/timeline";

export const pilotTimeline: ReelTimeline = {
  fps: 30,
  scenes: [
    {
      id: "hook",
      startSec: 0.0,
      endSec: 3.2,
      transition: "spatialPan",
      panFrom: { x: 0, y: 80 },
      headline: [
        { text: "الذكاء" },
        { text: "الاصطناعي" },
        { text: "مش" },
        { text: "سحر!", highlight: true },
      ],
      subtext: "السر الحقيقي في الـ Workflow",
      poses: [
        { offsetSec: 0.0, pose: "03_curious_thinking" },
        { offsetSec: 1.5, pose: "29_aha_idea" },
      ],
      doodles: [
        { kind: "question", x: 105, y: 265, scale: 1.0, rotationDeg: -12, color: "gold" },
        { kind: "sparkle", x: 885, y: 245, scale: 0.9, color: "cream", delayFrames: 10 },
      ],
      sfx: [
        { name: "chime_soft", offsetSec: 0.05, volume: 0.22 },
        { name: "subtle_pop", offsetSec: 1.5, volume: 0.24 },
      ],
    },
    {
      id: "dof-prompt",
      startSec: 3.2,
      endSec: 6.5,
      transition: "focusPull",
      headline: [
        { text: "برومبت" },
        { text: "واحد", highlight: true },
        { text: "صح" },
      ],
      subtext: "يرتّبلك الفكرة والمشاهد",
      uiCard: {
        kind: "prompt",
        title: "system_prompt.md",
        badge: "AI AGENT",
        promptText: "حوّل السكربت العربي لمشاهد حركة 2.5D دقيقة...",
        highlightSnippet: "2.5D Infinite Canvas • 30fps",
      },
      poses: [
        { offsetSec: 0.0, pose: "07_point_side_ui" },
        { offsetSec: 1.4, pose: "05_wink_stylus" },
      ],
      doodles: [
        { kind: "arrow", x: 155, y: 800, scale: 0.95, rotationDeg: -15, color: "gold", delayFrames: 12 },
        { kind: "grid", x: 865, y: 785, scale: 0.85, rotationDeg: 8, color: "cream", delayFrames: 14 },
      ],
      sfx: [
        { name: "soft_whoosh", offsetSec: 0.0, volume: 0.24 },
        { name: "ui_click", offsetSec: 0.35, volume: 0.22 },
        { name: "subtle_pop", offsetSec: 1.4, volume: 0.2 },
      ],
    },
    {
      id: "fullscreen-kashida",
      startSec: 6.5,
      endSec: 9.0,
      transition: "fullScreenTypo",
      edgeBleedWord: "سرعة",
      headline: [
        { text: "أسرع" },
        {
          text: "بكتير",
          highlight: true,
          kashida: { index: 4, count: 5 },
        },
      ],
      uiCard: {
        kind: "stat",
        metric: "10x",
        label: "إنتاج أسرع من المونتاج اليدوي",
        sublabel: "Remotion + Whisper Word Sync",
      },
      doodles: [
        { kind: "burst", x: 845, y: 550, scale: 1.05, color: "gold", delayFrames: 6 },
        { kind: "underline", x: 350, y: 895, scale: 1.15, color: "cream", delayFrames: 10 },
      ],
      sfx: [
        { name: "whip_whoosh", offsetSec: 0.0, volume: 0.25 },
        { name: "paper_rustle", offsetSec: 0.28, volume: 0.18 },
      ],
    },
    {
      id: "outro-code",
      startSec: 9.0,
      endSec: 12.0,
      transition: "spatialPan",
      panFrom: { x: -240, y: 120 },
      headline: [
        { text: "جاهز" },
        { text: "لأول" },
        { text: "ريل؟", highlight: true },
      ],
      uiCard: {
        kind: "code",
        title: "terminal — my-video",
        command: "npx remotion render PilotReel",
        outputLine: "✓ 1080x1920 @ 30fps ready",
      },
      poses: [
        { offsetSec: 0.0, pose: "39_snap_fingers_smirk" },
        { offsetSec: 1.15, pose: "08_wave_outro" },
      ],
      doodles: [
        { kind: "sparkle", x: 145, y: 785, scale: 0.95, color: "gold", delayFrames: 8 },
        { kind: "sparkle", x: 875, y: 235, scale: 0.85, color: "cream", delayFrames: 14 },
      ],
      sfx: [
        { name: "soft_whoosh", offsetSec: 0.0, volume: 0.22 },
        { name: "ui_click", offsetSec: 0.3, volume: 0.22 },
        { name: "chime_soft", offsetSec: 1.15, volume: 0.2 },
      ],
    },
  ],
};
