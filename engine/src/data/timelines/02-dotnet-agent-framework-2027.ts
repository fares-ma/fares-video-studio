import type { ReelTimeline } from "../../types/timeline";
import envelope from "../envelopes/02-dotnet-agent-framework-2027.json";

/**
 * Episode 02 · .NET + Microsoft Agent Framework 2027 plan.
 * Strictly synced to v12 studio audio (177.17s) with dynamic Fast/Slow pacing,
 * audible multi-layer SFX, varied smooth transitions, and balanced mascot motion.
 */
export const dotnetAgentFramework2027Timeline: ReelTimeline = {
  fps: 30,
  audio: "voice/02-dotnet-agent-framework-2027.mp3",
  envelope,
  bed: { src: "sounds/beds/bed_90bpm.wav", volume: 0.8 },
  hookBanner: { text: "خطة 2027: \u200E.NET + AI", highlight: "2027", untilSec: 3.6 },
  scenes: [
    // 01 [SLOW 1.00x]: 0.00 -> 7.68 ("التوجه العام في 2027 إن الشركات تبتدي إنها تقدم السيرفس الخاصة بيها بالـ AI الخاص بيها")
    {
      id: "01-cold-open",
      startSec: 0.0,
      endSec: 7.68,
      transition: "spatialPan",
      panFrom: { x: 1, y: 0.35 },
      headline: [
        { text: "التوجه", atSec: 0.0 },
        { text: "في", atSec: 0.9 },
        { text: "2027", mono: true, highlight: true, atSec: 1.4 },
      ],
      subtext: "الشركات بتقدّم خدماتها بالـ AI الخاص بيها",
      poses: [
        { offsetSec: 0.0, pose: "02_explain_finger_up", react: "nod", emote: "sparkles" },
        { offsetSec: 2.95, pose: "34_calm_neutral_smile" },
      ],
      doodles: [
        { kind: "sparkle", x: 125, y: 245, scale: 0.9, color: "gold", delayFrames: 12 },
        { kind: "circle", x: 890, y: 260, scale: 0.8, color: "cream", delayFrames: 36 },
      ],
      sfx: [
        { name: "subtle_pop", offsetSec: 1.4, volume: 0.26 },
        { name: "chime_soft", offsetSec: 5.8, volume: 0.22 },
      ],
    },
    // 02 [FAST 1.21x]: 7.68 -> 20.50 ("السلام عليكم... Daily Diary أو يوميات... المخططات... تحديثات")
    {
      id: "02-intro-diary",
      startSec: 7.68,
      endSec: 20.5,
      transition: "focusPull",
      headline: [
        { text: "Daily", mono: true, atSec: 3.5 },
        { text: "Diary", mono: true, atSec: 4.0 },
        { text: "يوميات", highlight: true, atSec: 5.1 },
      ],
      subtext: "تحديثات الخطة والمشاريع",
      poses: [
        { offsetSec: 0.0, pose: "01_welcome_smile", react: "nod", hands: [{ id: "wave_R_08", motion: "wave" }] },
        { offsetSec: 2.5, pose: "34_calm_neutral_smile" },
        { offsetSec: 7.6, pose: "15_writing_notes", react: "squash" },
      ],
      doodles: [
        { kind: "circle", x: 870, y: 250, scale: 0.85, color: "cream", delayFrames: 105 },
        { kind: "dashArrow", x: 160, y: 690, scale: 0.85, rotationDeg: -18, color: "gold", delayFrames: 155 },
      ],
      sfx: [
        { name: "soft_whoosh", offsetSec: -0.1, volume: 0.24 },
        { name: "subtle_pop", offsetSec: 5.1, volume: 0.25 },
      ],
    },
    // 03 [FAST 1.22x]: 20.50 -> 50.80 (Link Development, FodwaShop, DEPI, .NET MAUI, Tawjeh)
    {
      id: "03-background-list",
      startSec: 20.5,
      endSec: 50.8,
      transition: "spatialPan",
      panFrom: { x: -1, y: 0.3 },
      mascotSide: "right",
      headline: [
        { text: "خبراتي", atSec: 0.15 },
        { text: "في", atSec: 1.5 },
        { text: ".NET", mono: true, highlight: true, atSec: 3.2 },
      ],
      uiCard: {
        kind: "list",
        title: "fares-career.log",
        items: [
          "2025 · Link Development (.NET Intern)",
          "FodwaShop · Backend .NET (1y 3m)",
          "DEPI · 2nd Place (Software Engineer)",
          "Freelance · Desktop & Mobile (.NET MAUI)",
          "Tawjeh · Tech Lead (.NET)",
        ],
        // Synced directly to v12 1.22x spoken words relative to 20.50s:
        itemsAtSec: [2.9, 8.2, 12.4, 17.5, 27.6],
      },
      poses: [
        { offsetSec: 0.0, pose: "34_calm_neutral_smile", react: "nod" },
        { offsetSec: 12.4, pose: "25_count_two", react: "squash" },
        { offsetSec: 17.5, pose: "32_typing_fast" },
        { offsetSec: 27.6, pose: "34_calm_neutral_smile", react: "nod" },
      ],
      sfx: [
        { name: "soft_whoosh", offsetSec: -0.1, volume: 0.24 },
        { name: "ui_click", offsetSec: 2.9, volume: 0.25 },
        { name: "ui_click", offsetSec: 8.2, volume: 0.25 },
        { name: "ui_click", offsetSec: 12.4, volume: 0.26 },
        { name: "ui_click", offsetSec: 17.5, volume: 0.25 },
        { name: "ui_click", offsetSec: 27.6, volume: 0.26 },
      ],
    },
    // 04a [SLOW 1.00x]: 50.80 -> 54.65 ("فاتوقع من الخلفية أو اللي حكيته ده دلوقتي")
    {
      id: "04a-from-bg",
      startSec: 50.8,
      endSec: 54.65,
      transition: "focusPull",
      headline: [
        { text: "من", atSec: 0.1 },
        { text: "الخلفية", highlight: true, atSec: 0.8 },
        { text: "دي", atSec: 1.5 },
      ],
      subtext: "اللي حكيته ليك دلوقتي",
      poses: [
        { offsetSec: 0.0, pose: "02_explain_finger_up", react: "tilt" },
      ],
      sfx: [
        { name: "soft_whoosh", offsetSec: -0.1, volume: 0.24 },
      ],
    },
    // 04b [SLOW 1.00x]: 54.65 -> 59.08 ("استنتجتوا إن أنا .NET Developer لحد الصميم")
    {
      id: "04b-dotnet-core",
      startSec: 54.65,
      endSec: 59.08,
      transition: "fullScreenTypo",
      edgeBleedWord: "الصميم",
      headline: [
        { text: ".NET", mono: true, atSec: 0.9 },
        { text: "لحد", atSec: 2.2 },
        { text: "الصميم", highlight: true, atSec: 3.1 },
      ],
      impacts: [{ atSec: 3.1, strength: 0.7 }],
      doodles: [
        { kind: "burst", x: 860, y: 580, scale: 1.1, color: "gold", delayFrames: 92 },
        { kind: "sparkle", x: 140, y: 1220, scale: 0.9, color: "cream", delayFrames: 96 },
      ],
      sfx: [
        { name: "whip_whoosh", offsetSec: -0.12, volume: 0.28 },
        { name: "snap", offsetSec: 3.1, volume: 0.26 },
      ],
    },
    // 05 [MED 1.14x]: 59.08 -> 67.45 ("استثماري أو الخطة اللي ناوي عليها في 2027 إني أكمل تطوير في مجال الـ .NET")
    {
      id: "05-invest-2027",
      startSec: 59.08,
      endSec: 67.45,
      transition: "focusPull",
      headline: [
        { text: "استثماري", atSec: 0.15 },
        { text: "في", atSec: 2.85 },
        { text: "2027", mono: true, highlight: true, atSec: 3.15 },
      ],
      subtext: "تطوير وتعمّق في مجال .NET",
      poses: [
        { offsetSec: 0.0, pose: "02_explain_finger_up", react: "nod" },
        { offsetSec: 4.3, pose: "11_thumbs_up", react: "squash", emote: "sparkles" },
      ],
      doodles: [
        { kind: "underline", x: 480, y: 560, scale: 1.1, color: "gold", delayFrames: 96 },
      ],
      sfx: [
        { name: "soft_whoosh", offsetSec: -0.1, volume: 0.24 },
        { name: "subtle_pop", offsetSec: 3.15, volume: 0.26 },
        { name: "chime_soft", offsetSec: 4.35, volume: 0.22 },
      ],
    },
    // 06 [FAST 1.22x]: 67.45 -> 78.10 ("حالياً مش هيخفى علينا إن الـ AI ساب بصمة عميقة في 2026 ولسه في 2027")
    {
      id: "06-ai-2026",
      startSec: 67.45,
      endSec: 78.1,
      transition: "spatialPan",
      panFrom: { x: 0.85, y: 0.45 },
      headline: [
        { text: "بصمة", atSec: 2.8 },
        { text: "AI", mono: true, highlight: true, atSec: 1.8 },
        { text: "2026", mono: true, atSec: 6.3 },
      ],
      subtext: "وبصمة أعمق كمان في 2027",
      poses: [
        { offsetSec: 0.0, pose: "03_curious_thinking", react: "tilt", emote: "question" },
        { offsetSec: 2.8, pose: "35_impressed_ooh", react: "squash" },
      ],
      sfx: [
        { name: "soft_whoosh", offsetSec: -0.1, volume: 0.24 },
        { name: "subtle_pop", offsetSec: 6.3, volume: 0.24 },
        { name: "subtle_pop", offsetSec: 9.8, volume: 0.26 },
      ],
    },
    // 07 [FAST 1.22x]: 78.10 -> 89.60 ("مش هتناقش في الـ MCPs ولا الـ Skills ولا الكلام الجميل ده اللي اتهرى في 2026")
    {
      id: "07-skip-2026-hype",
      startSec: 78.1,
      endSec: 89.6,
      transition: "focusPull",
      mascotSide: "left",
      headline: [
        { text: "مش", atSec: 1.6 },
        { text: "هتناقش", atSec: 1.9 },
        { text: "في ده", highlight: true, atSec: 2.6 },
      ],
      uiCard: {
        kind: "scatter",
        title: "اتهرى في 2026",
        columns: 2,
        items: [
          { glyph: "MCPs", label: "MCP Servers", tone: "gold" },
          { glyph: "SKILL", label: "AI Skills", tone: "cream" },
          { glyph: "AGENT", label: "Agentic Coding", tone: "dark" },
          { glyph: "2026", label: "Prompts & Hype", tone: "cream" },
        ],
        itemsAtSec: [3.2, 4.5, 5.8, 7.1],
        snapAtSec: 7.7,
      },
      poses: [
        { offsetSec: 0.0, pose: "06_skeptical_stop", react: "recoil" },
        { offsetSec: 3.2, pose: "36_rolling_eyes_sarcastic", react: "tilt" },
      ],
      doodles: [
        { kind: "arrow", x: 890, y: 1120, scale: 0.85, rotationDeg: 155, color: "gold", delayFrames: 95 },
      ],
      sfx: [
        { name: "soft_whoosh", offsetSec: -0.1, volume: 0.24 },
        { name: "paper_rustle", offsetSec: 3.2, volume: 0.24 },
        { name: "paper_rustle", offsetSec: 4.5, volume: 0.22 },
        { name: "paper_rustle", offsetSec: 5.8, volume: 0.22 },
        { name: "paper_rustle", offsetSec: 7.1, volume: 0.22 },
        { name: "whip_whoosh", offsetSec: 7.6, volume: 0.24 },
        { name: "snap", offsetSec: 7.75, volume: 0.26 },
      ],
    },
    // 08 [FAST 1.22x]: 89.60 -> 93.12 ("أنا جاي دلوقتي عشان أفتح أبواب ما كانتش مفتوحة قبل كده")
    {
      id: "08-open-new-doors",
      startSec: 89.6,
      endSec: 93.12,
      transition: "paperTear",
      headline: [
        { text: "أبواب", atSec: 2.0 },
        { text: "ما اتفتحتش", highlight: true, atSec: 2.75 },
        { text: "قبل كده", atSec: 3.45 },
      ],
      poses: [
        { offsetSec: 0.0, pose: "29_aha_idea", react: "nod", emote: "idea" },
        { offsetSec: 2.0, pose: "34_calm_neutral_smile" },
      ],
      doodles: [
        { kind: "sparkle", x: 140, y: 265, scale: 0.9, color: "gold", delayFrames: 60 },
        { kind: "dashArrow", x: 870, y: 310, scale: 0.85, rotationDeg: 25, color: "cream", delayFrames: 75 },
      ],
      sfx: [
        { name: "chime_soft", offsetSec: 2.0, volume: 0.24 },
      ],
    },
    // 09 [SLOW 1.00x]: 93.12 -> 97.52 ("كل الشركات تبتدي إنها تعمل LLMs خاصة بيها و Tools خاصة بيها بالـ AI")
    {
      id: "09-shift-2027",
      startSec: 93.12,
      endSec: 97.52,
      transition: "inkWipe",
      headline: [
        { text: "LLMs", mono: true, highlight: true, atSec: 1.75 },
        { text: "و Tools", mono: true, highlight: true, atSec: 2.75 },
        { text: "خاصة", atSec: 3.45 },
      ],
      subtext: "لكل شركة باستخدام الـ AI",
      poses: [
        { offsetSec: 0.0, pose: "02_explain_finger_up", react: "nod" },
        { offsetSec: 2.6, pose: "38_wide_hands_huge", react: "squash" },
      ],
      sfx: [
        { name: "riser_short", offsetSec: 0.25, volume: 0.2 },
        { name: "chime_soft", offsetSec: 1.75, volume: 0.26 },
        { name: "subtle_pop", offsetSec: 2.75, volume: 0.24 },
      ],
    },
    // 10 [FAST 1.21x]: 97.52 -> 108.90 ("إن بالفعل أغلب الشركات الأجنبية... العربية... أنت كـ Developer تتعلم Tools الشركة")
    {
      id: "10-companies-and-dev",
      startSec: 97.52,
      endSec: 108.9,
      transition: "spatialPan",
      panFrom: { x: -1, y: 0.25 },
      headline: [
        { text: "الأجنبية", atSec: 1.2 },
        { text: "والعربية", atSec: 3.0 },
        { text: "Developer", mono: true, highlight: true, atSec: 5.5 },
      ],
      subtext: "إزاي تتعامل مع Tools الشركة",
      poses: [
        { offsetSec: 0.0, pose: "34_calm_neutral_smile", hands: [{ id: "two_L_25", motion: "pop" }] },
        { offsetSec: 5.4, pose: "02_explain_finger_up", react: "nod" },
      ],
      sfx: [
        { name: "soft_whoosh", offsetSec: -0.1, volume: 0.24 },
        { name: "subtle_pop", offsetSec: 5.5, volume: 0.25 },
      ],
    },
    // 11 [FAST 1.21x]: 108.90 -> 118.05 ("يعني أنت كـ Backend محتاج إزاي تربط الـ Backend service بالـ LLM وتتعامل بالـ RAG")
    {
      id: "11-backend-rag-code",
      startSec: 108.9,
      endSec: 118.05,
      transition: "focusPull",
      mascotSide: "right",
      headline: [
        { text: "Backend", mono: true, highlight: true, atSec: 1.2 },
        { text: "×", mono: true, atSec: 2.3 },
        { text: "LLM & RAG", mono: true, highlight: true, atSec: 5.2 },
      ],
      uiCard: {
        kind: "code",
        title: "backend-ai-pipeline.cs",
        command: "dotnet run --connect-llm --rag --tools",
        outputLine: "✓ Backend .NET ↔ Custom LLM + RAG Ready",
      },
      poses: [
        { offsetSec: 0.0, pose: "32_typing_fast", react: "squash" },
        { offsetSec: 4.9, pose: "07_point_side_ui", react: "nod" },
      ],
      sfx: [
        { name: "soft_whoosh", offsetSec: -0.1, volume: 0.24 },
        { name: "ui_click", offsetSec: 0.35, volume: 0.26 },
        { name: "typing", offsetSec: 0.55, volume: 0.24 },
        { name: "ding", offsetSec: 5.2, volume: 0.24 },
      ],
    },
    // 12 [FAST 1.20x]: 118.05 -> 128.35 ("كان زمان شركات الـ AI نفسها: OpenAI و Anthropic")
    {
      id: "12-past-apis",
      startSec: 118.05,
      endSec: 128.35,
      transition: "spatialPan",
      panFrom: { x: 1, y: -0.35 },
      headline: [
        { text: "زمان", atSec: 0.5 },
        { text: "OpenAI", mono: true, highlight: true, atSec: 5.1 },
        { text: "Anthropic", mono: true, highlight: true, atSec: 6.45 },
      ],
      subtext: "APIs و Packages جاهزة من برّه",
      poses: [
        { offsetSec: 0.0, pose: "03_curious_thinking", react: "tilt", emote: "question" },
        { offsetSec: 5.1, pose: "34_calm_neutral_smile" },
      ],
      doodles: [
        { kind: "question", x: 120, y: 260, scale: 0.85, rotationDeg: -8, color: "gold", delayFrames: 18 },
      ],
      sfx: [
        { name: "soft_whoosh", offsetSec: -0.1, volume: 0.24 },
        { name: "subtle_pop", offsetSec: 5.1, volume: 0.24 },
        { name: "subtle_pop", offsetSec: 6.45, volume: 0.24 },
      ],
    },
    // 13 [SLOW 1.00x]: 128.35 -> 134.10 ("دلوقتي شركات زي Microsoft عملت Framework خاص بالـ Agentic coding")
    {
      id: "13-compare-now",
      startSec: 128.35,
      endSec: 134.1,
      transition: "focusPull",
      mascotSide: "left",
      headline: [
        { text: "دلوقتي", highlight: true, atSec: 0.15 },
        { text: "Microsoft", mono: true, atSec: 1.15 },
        { text: "Framework", mono: true, highlight: true, atSec: 2.35 },
      ],
      uiCard: {
        kind: "compare",
        leftLabel: "زمان",
        leftValue: "OpenAI / Anthropic APIs",
        rightLabel: "دلوقتي",
        rightValue: "Microsoft Agent Framework",
      },
      poses: [
        { offsetSec: 0.0, pose: "29_aha_idea", react: "nod", emote: "idea" },
      ],
      sfx: [
        { name: "soft_whoosh", offsetSec: -0.1, volume: 0.24 },
        { name: "ui_click", offsetSec: 0.35, volume: 0.26 },
        { name: "riser_short", offsetSec: 4.5, volume: 0.22 },
      ],
    },
    // 14 [SLOW 1.00x]: 134.10 -> 136.32 ("Microsoft Agent Framework")
    {
      id: "14-agent-framework-reveal",
      startSec: 134.1,
      endSec: 136.32,
      transition: "whipZoom",
      headline: [
        { text: "Microsoft", mono: true, atSec: 0.0 },
        { text: "Agent Framework", mono: true, highlight: true, atSec: 0.5 },
      ],
      subtext: "Agentic AI · .NET 11",
      impacts: [{ atSec: 0.5, strength: 0.65 }],
      fx: [{ kind: "confetti", atSec: 0.5 }],
      poses: [
        { offsetSec: 0.0, pose: "04_excited_amazed", react: "jump", emote: "sparkles" },
      ],
      doodles: [
        { kind: "sparkle", x: 140, y: 260, scale: 0.95, color: "gold", delayFrames: 8 },
        { kind: "sparkle", x: 920, y: 290, scale: 0.85, color: "gold", delayFrames: 14 },
      ],
      sfx: [
        { name: "whip_whoosh", offsetSec: -0.12, volume: 0.3 },
        { name: "chime_soft", offsetSec: 0.5, volume: 0.3 },
      ],
    },
    // 15 [MED 1.17x]: 136.32 -> 144.15 ("أنا في البداية كنت ناوي أذاكر Semantic Kernel و Agentic Tools")
    {
      id: "15-semantic-kernel",
      startSec: 136.32,
      endSec: 144.15,
      transition: "spatialPan",
      panFrom: { x: 1, y: 0.3 },
      headline: [
        { text: "في البداية", atSec: 0.45 },
        { text: "Semantic Kernel", mono: true, highlight: true, atSec: 2.5 },
        { text: "Agentic Tools", mono: true, atSec: 4.1 },
      ],
      poses: [
        { offsetSec: 0.0, pose: "15_writing_notes", react: "nod" },
      ],
      sfx: [
        { name: "soft_whoosh", offsetSec: -0.1, volume: 0.24 },
        { name: "subtle_pop", offsetSec: 2.5, volume: 0.24 },
      ],
    },
    // 16 [MED 1.17x]: 144.15 -> 157.02 ("بس بعد تحديثات .NET 11... نبص عليه نظرة أعمق لأنه طريق 2027")
    {
      id: "16-dotnet11-update",
      startSec: 144.15,
      endSec: 157.02,
      transition: "focusPull",
      headline: [
        { text: "تحديثات", atSec: 0.9 },
        { text: ".NET 11", mono: true, highlight: true, atSec: 1.6 },
        { text: "نظرة أعمق", highlight: true, atSec: 7.9 },
      ],
      subtext: "Microsoft Agent Framework · طريق 2027",
      poses: [
        { offsetSec: 0.0, pose: "35_impressed_ooh", react: "tilt" },
        { offsetSec: 4.1, pose: "02_explain_finger_up", react: "nod" },
      ],
      sfx: [
        { name: "soft_whoosh", offsetSec: -0.1, volume: 0.24 },
        { name: "subtle_pop", offsetSec: 1.6, volume: 0.26 },
        { name: "chime_soft", offsetSec: 7.9, volume: 0.24 },
      ],
    },
    // 17 [FAST 1.22x]: 157.02 -> 168.30 ("تعمّق + مذاكرة + MVPs بسيطة للـ CV + مشاريع و Tricks")
    {
      id: "17-execution-checklist",
      startSec: 157.02,
      endSec: 168.3,
      transition: "paperTear",
      mascotSide: "right",
      headline: [
        { text: "خطة", atSec: 0.3 },
        { text: "التنفيذ", highlight: true, atSec: 1.3 },
      ],
      uiCard: {
        kind: "checklist",
        title: "الخطوات الجاية",
        items: [
          { text: "مذاكرة Microsoft Agent Framework", done: true },
          { text: "بناء MVPs بسيطة للـ CV", done: true },
          { text: "مشاركة المشاريع والـ Tricks", done: true },
        ],
        tickAtSec: [2.2, 4.4, 7.6],
      },
      poses: [
        { offsetSec: 0.0, pose: "34_calm_neutral_smile", hands: [{ id: "one_L_37", motion: "pop" }] },
        { offsetSec: 4.4, pose: "34_calm_neutral_smile", hands: [{ id: "two_L_25", motion: "pop" }] },
        { offsetSec: 7.6, pose: "11_thumbs_up", react: "squash", emote: "check" },
      ],
      sfx: [
        { name: "tick", offsetSec: 2.2, volume: 0.24 },
        { name: "tick", offsetSec: 4.4, volume: 0.24 },
        { name: "tick", offsetSec: 7.6, volume: 0.26 },
        { name: "chime_soft", offsetSec: 8.4, volume: 0.25 },
      ],
    },
    // 18 [SLOW 1.00x]: 168.30 -> 177.00 ("مستني آراءكم... ما تنساش اللايك والسبسكرايب")
    {
      id: "18-outro-cta",
      startSec: 168.3,
      endSec: 177.0,
      transition: "spatialPan",
      panFrom: { x: 0, y: -1 },
      headline: [
        { text: "مستني", atSec: 0.1 },
        { text: "آراءكم", highlight: true, atSec: 0.9 },
        { text: "لايك و Subscribe", mono: true, atSec: 7.3 },
      ],
      subtext: "لو مريت بنفس التجربة شاركنا",
      poses: [
        { offsetSec: 0.0, pose: "34_calm_neutral_smile" },
        { offsetSec: 3.9, pose: "03_curious_thinking", emote: "thinking" },
        { offsetSec: 7.2, pose: "11_thumbs_up", react: "nod", hands: [{ id: "thumbs_up_R_11", motion: "pop" }] },
      ],
      doodles: [
        { kind: "heart", x: 140, y: 270, scale: 0.85, color: "gold", delayFrames: 42 },
      ],
      sfx: [
        { name: "soft_whoosh", offsetSec: -0.1, volume: 0.24 },
        { name: "ui_click", offsetSec: 7.3, volume: 0.26 },
        { name: "subtle_pop", offsetSec: 7.8, volume: 0.24 },
      ],
    },
    // 19 [Closing Card]: 177.00 -> 179.50 (<= 180.0s IG Reels cap)
    {
      id: "19-end-card",
      startSec: 177.0,
      endSec: 179.5,
      transition: "whipZoom",
      layout: "card",
      mascotSide: "right",
      headline: [
        { text: "خطة 2027", mono: true, atSec: 0.05 },
        { text: "لسه بادية", highlight: true, atSec: 0.3 },
      ],
      endCard: { cta: "تابعني", note: "وشاركني رأيك في الكومنتات" },
      poses: [
        { offsetSec: 0.0, pose: "08_wave_outro", talk: false, hands: [{ id: "wave_R_08", motion: "wave" }] },
        { offsetSec: 1.0, pose: "23_laughing_eyes_closed", react: "jump", emote: "hearts" },
      ],
      sfx: [
        { name: "whip_whoosh", offsetSec: -0.12, volume: 0.26 },
        { name: "ui_click", offsetSec: 0.9, volume: 0.28 },
        { name: "chime_soft", offsetSec: 1.0, volume: 0.26 },
      ],
    },
  ],
};
