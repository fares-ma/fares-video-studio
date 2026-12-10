import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BackgroundLayer } from "../components/BackgroundLayer";
import { FxLayer, glitchStyle, activeFx } from "../components/FxLayer";
import { MascotRig } from "../components/MascotRig";
import { TechUICard } from "../components/TechUICard";
import { autoSfx } from "../engine/autoSfx";
import { FONTS } from "../tokens/fonts";
import { COLORS } from "../tokens/theme";
import type { PoseCue, ReelTimeline, SceneSpec, UICardSpec } from "../types/timeline";

/**
 * The catalog: every reaction, hand motion, eye, emote, screen effect and card
 * the engine has, one after another with its name, so we can pick from it
 * when storyboarding. Render: npm run library (-> 4-docs/library/).
 */
export interface LibraryItem {
  section: string;
  /** Arabic name shown big */
  name: string;
  /** what to write in the timeline */
  code: string;
  cue?: PoseCue;
  card?: UICardSpec;
  fx?: SceneSpec["fx"];
  frames?: number;
}

const base = "34_calm_neutral_smile" as const;
const R = (name: string, react: PoseCue["react"], pose: PoseCue["pose"] = base): LibraryItem => ({
  section: "ردود الفعل", name, code: `react: "${react}"`, cue: { offsetSec: 0, pose, talk: false, react }, frames: 54,
});
const Hd = (name: string, motion: string, id: string): LibraryItem => ({
  section: "حركات الإيد", name, code: `hands: [{ id: "${id}", motion: "${motion}" }]`,
  cue: { offsetSec: 0, pose: base, talk: false, hands: [{ id: id as never, motion: motion as never }] }, frames: 54,
});
const E = (name: string, eyes: PoseCue["eyes"]): LibraryItem => ({
  section: "العيون", name, code: `eyes: "${eyes}"`, cue: { offsetSec: 0, pose: base, talk: false, eyes }, frames: 45,
});
const M = (name: string, emote: PoseCue["emote"], pose: PoseCue["pose"] = base, emoteText?: string): LibraryItem => ({
  section: "التعبيرات", name, code: `emote: "${emote}"${emoteText ? `, emoteText: "${emoteText}"` : ""}`,
  cue: { offsetSec: 0, pose, talk: false, emote, emoteText }, frames: 48,
});
const F = (name: string, kind: NonNullable<SceneSpec["fx"]>[number]["kind"]): LibraryItem => ({
  section: "مؤثرات الكادر", name, code: `fx: [{ kind: "${kind}", atSec }]`,
  cue: { offsetSec: 0, pose: base, talk: false }, fx: [{ kind, atSec: 0.2 }], frames: 66,
});
const C = (name: string, card: UICardSpec, frames = 100): LibraryItem => ({
  section: "الكروت", name, code: `uiCard: { kind: "${card.kind}", … }`, card, frames,
});

export const LIBRARY: LibraryItem[] = [
  R("نطّة", "jump"),
  R("هزّة راس لأ", "shake"),
  R("إيماءة آه", "nod"),
  R("ميلة فضول", "tilt", "03_curious_thinking"),
  R("انضغاط", "squash"),
  R("رجوع من الصدمة", "recoil", "09_shocked_mindblown"),
  R("زووم درامي", "dramaZoom", "22_squinting_suspicious"),
  R("لفّة فرحة", "spin", "23_laughing_eyes_closed"),
  R("سيحان وإحباط", "sink", "19_deadpan_neutral"),
  R("ترعيشة", "shiver", "24_nervous_sweat"),
  R("بصّة من تحت", "peek", "21_side_glance_smirk"),
  R("نطنطة فرحانة", "happyBounce", "04_excited_amazed"),
  R("طفو", "float", "18_blink_smile"),
  R("قرّب للكاميرا", "leanIn", "02_explain_finger_up"),

  Hd("تطلع فجأة", "pop", "thumbs_up_R_11"),
  Hd("تلويح", "wave", "wave_R_08"),
  Hd("مع الكلام", "beat", "open_palm_R_01"),
  Hd("هزّة", "shake", "stop_L_06"),
  Hd("شاور عليك!", "thrust", "point_side_R_07"),
  Hd("خبط / عدّ", "tap", "one_L_37"),
  Hd("يمين وشمال", "swipe", "shrug_R_27"),
  Hd("تطلع من تحت", "raise", "phone_R_12"),
  Hd("سرحان", "drift", "finger_heart_R_40"),

  E("دوخة", "spiral"),
  E("انبهار", "stars"),
  E("خلاص اتهدّيت", "x"),
  E("متأثر", "teary"),
  E("حب", "hearts"),
  E("صدمة", "tiny"),
  E("لمعة أنمي", "sparkle"),
  E("بصّة جانبية", "side"),

  M("عرق", "sweat", "24_nervous_sweat"),
  M("غضب", "anger", "22_squinting_suspicious"),
  M("لمعة", "sparkles"),
  M("سؤال", "question", "03_curious_thinking"),
  M("تعجّب", "exclaim", "09_shocked_mindblown"),
  M("كسوف", "blush"),
  M("فكرة", "idea", "29_aha_idea"),
  M("قلوب", "hearts", "16_heart_eyes_love"),
  M("صدمة", "shock", "24_nervous_sweat"),
  M("نوم", "zzz", "18_blink_smile"),
  M("مزاج", "music", "31_holding_coffee"),
  M("دموع", "tears", "19_deadpan_neutral"),
  M("سحابة مطر", "raincloud", "19_deadpan_neutral"),
  M("دوخة", "dizzy", "09_shocked_mindblown"),
  M("حماس نار", "fire", "33_talking_enthusiastic"),
  M("بفكّر", "thinking", "20_looking_up_text"),
  M("فقاعة كلام", "speech", "33_talking_enthusiastic", "يلا!"),
  M("صح", "check", "11_thumbs_up"),
  M("غلط", "cross", "06_skeptical_stop"),
  M("هالة", "halo", "18_blink_smile"),
  M("بخار عصبية", "steam", "22_squinting_suspicious"),

  F("قصاقيص احتفال", "confetti"),
  F("خطوط سرعة", "speedLines"),
  F("سبوت لايت", "spotlight"),
  F("جلتش", "glitch"),
  F("مطر حزين", "rain"),

  C("محادثة AI", {
    kind: "chat",
    title: "Claude",
    messages: [
      { from: "me", text: "لخّصلي المحاضرة في 3 نقط", atSec: 0.2 },
      { from: "ai", text: "1) الفكرة الأساسية 2) مثال 3) تمرين صغير ✓", atSec: 1.0 },
    ],
  }, 120),
  C("لقطة شاشة + زووم", { kind: "screen", frame: "browser", src: "images/screens/sample-browser.png", url: "tools.example.com", focus: { x: 0.83, y: 0.75, zoom: 2, atSec: 1.3 } }, 110),
  C("موبايل + زووم", { kind: "screen", frame: "phone", src: "images/screens/sample-phone.png", focus: { x: 0.5, y: 0.37, zoom: 1.8, atSec: 1.2 } }, 110),
  C("عدّاد الجيش", { kind: "countdown", daysLeft: 34, crossDays: 1 }, 90),
  C("قايمة مهام", {
    kind: "checklist",
    title: "مذاكرة النهارده",
    items: [{ text: "Algorithms", done: true }, { text: "English · 30 دقيقة", done: true }, { text: "Docker", done: false }],
  }, 100),
];

const SECTION_FRAMES = 24;

export function libraryLayout(fps = 30) {
  const out: { item?: LibraryItem; section?: string; from: number; frames: number }[] = [];
  let f = 0;
  let last = "";
  for (const item of LIBRARY) {
    if (item.section !== last) {
      out.push({ section: item.section, from: f, frames: SECTION_FRAMES });
      f += SECTION_FRAMES;
      last = item.section;
    }
    const frames = item.frames ?? Math.round(1.6 * fps);
    out.push({ item, from: f, frames });
    f += frames;
  }
  return { entries: out, total: f };
}

const Label: React.FC<{ section: string; name: string; code: string; index: number; count: number }> = ({ section, name, code, index, count }) => (
  <div style={{ position: "absolute", top: 130, left: 0, right: 0, textAlign: "center" }}>
    <div dir="rtl" style={{ fontFamily: FONTS.body, fontWeight: 600, fontSize: 34, color: COLORS.textSecondary }}>
      {section} · {index}/{count}
    </div>
    <div dir="rtl" style={{ fontFamily: FONTS.display, fontWeight: 700, fontSize: 96, color: COLORS.textPunchline, lineHeight: 1.25 }}>
      {name}
    </div>
    <div dir="ltr" style={{ fontFamily: FONTS.mono, fontWeight: 700, fontSize: 30, color: COLORS.textHighlight, marginTop: 6 }}>
      {code}
    </div>
  </div>
);

const ItemView: React.FC<{ item: LibraryItem; index: number; count: number }> = ({ item, index, count }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const scene: SceneSpec = {
    id: "lib",
    startSec: 0,
    endSec: (item.frames ?? 48) / fps,
    transition: "focusPull",
    headline: [],
    poses: item.cue ? [item.cue] : undefined,
    fx: item.fx,
    uiCard: item.card,
  };
  // little fake voice so "beat" hands and bobbing have something to follow
  const loud = item.code.includes("beat") ? 0.5 + 0.5 * Math.sin(frame * 0.5) : 0;
  const sfx = autoSfx({ fps, scenes: [scene] } as ReelTimeline, fps);
  return (
    <AbsoluteFill style={{ ...glitchStyle(activeFx([scene], frame, fps), frame) }}>
      {item.card ? (
        <div style={{ position: "absolute", top: 520, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
          <TechUICard card={item.card} sceneStartFrame={0} delayFrames={0} />
        </div>
      ) : null}
      {item.cue ? (
        <MascotRig cues={[item.cue]} cueStartFrame={0} loudness={loud} autoBlink={false} centerX={540} top={item.card ? 1180 : 640} size={item.card ? 700 : 1000} />
      ) : null}
      <FxLayer scenes={[scene]} />
      <Label section={item.section} name={item.name} code={item.code} index={index} count={count} />
      {sfx.map((h, i) => (
        <Sequence key={i} from={h.frame} durationInFrames={45}>
          <Audio src={staticFile(`sounds/sfx/${h.name}.wav`)} volume={h.volume} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

export const Library: React.FC = () => {
  const { entries } = libraryLayout();
  const count = LIBRARY.length;
  let n = 0;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <BackgroundLayer cameraX={0} cameraY={0} zoom={1} />
      {entries.map((e, i) => {
        if (e.section) {
          return (
            <Sequence key={i} from={e.from} durationInFrames={e.frames}>
              <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
                <div dir="rtl" style={{ fontFamily: FONTS.display, fontWeight: 700, fontSize: 130, color: COLORS.textHighlight }}>
                  {e.section}
                </div>
              </AbsoluteFill>
            </Sequence>
          );
        }
        n++;
        return (
          <Sequence key={i} from={e.from} durationInFrames={e.frames}>
            <ItemView item={e.item!} index={n} count={count} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

/** One-image index of the catalog: every item frozen mid-animation in a grid */
export const SHEET_COLS = 8;
export const SHEET_TILE = { w: 216, h: 384 };

export const LibrarySheet: React.FC = () => {
  const count = LIBRARY.length;
  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.bgVignette }}>
      {LIBRARY.map((item, i) => {
        const frames = item.frames ?? 48;
        const at = Math.round(frames * (item.card ? 0.8 : 0.55));
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: (i % SHEET_COLS) * SHEET_TILE.w,
              top: Math.floor(i / SHEET_COLS) * SHEET_TILE.h,
              width: 1080,
              height: 1920,
              transform: `scale(${SHEET_TILE.w / 1080})`,
              transformOrigin: "0 0",
              overflow: "hidden",
              outline: "6px solid #000",
            }}
          >
            <BackgroundLayer cameraX={0} cameraY={0} zoom={1} />
            {/* a Sequence starting in the past shows its children at frame `at` */}
            <Sequence from={-at} layout="none">
              <ItemView item={item} index={i + 1} count={count} />
            </Sequence>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
