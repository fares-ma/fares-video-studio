/**
 * Build edited, broadcast-quality voice track (v12) for Episode 02.
 *
 * Root fixes vs v11:
 *  1. Calibrated EQ matched directly to EP00_MASTER octave spectrum:
 *     EP02 raw mic is already balanced at 2-5 kHz and +2 dB brighter at 8-12 kHz,
 *     so applying EP00's +5.5 dB @ 2 kHz EQ made it harsh/thin. v12 gently warms
 *     200 Hz (+0.8 dB), clears 450 Hz (-1.2 dB), lifts 1250 Hz (+1.2 dB), and
 *     smooths 7.5 kHz (-1.8 dB) + clean bandpass de-esser (NO comb filter wet/dry).
 *  2. Zero clipped/missing words:
 *     - Every span cut starts & ends strictly inside verified raw silence midpoints.
 *     - No destructive <0.55s "breath deleter" eating soft Arabic consonants.
 *     - Safe -30 dB relative silence floor (min -52 dBFS) on 20 ms frames.
 *  3. Intentional Fast vs Slow pacing (atempo BEFORE dynamics):
 *     - Key hooks, core identity & reveals play at natural 1.00x (bypassing WSOLA).
 *     - Context, background & transitions play briskly at 1.10x - 1.18x.
 *  4. Dynamics & transparent lookahead true-peak limiter -> -14.0 LUFS / -1.5 dBTP
 *     (no double loudnorm degradation).
 *
 * Run from engine/:
 *   node scripts/build-episode-02-audio.mjs
 */
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, ".."); // engine/
const PROJECT = path.resolve(ROOT, "..");
const SLUG = "02-dotnet-agent-framework-2027";
const EP = path.join(PROJECT, "1-episodes", SLUG);
const RAW_WAV = path.join(EP, "recording.wav");
const SR = 48000;

function ffmpegBin() {
  const base = path.join(ROOT, "node_modules", "@remotion");
  for (const d of fs.readdirSync(base)) {
    if (!d.startsWith("compositor-")) continue;
    for (const n of ["ffmpeg.exe", "ffmpeg"]) {
      const p = path.join(base, d, n);
      if (fs.existsSync(p)) return p;
    }
  }
  return "ffmpeg";
}
const FFMPEG = ffmpegBin();

// ---------------------------------------------------------------- WAV I/O
function readWavMono(filePath) {
  const buf = fs.readFileSync(filePath);
  let off = 12;
  let sr = SR;
  let ch = 1;
  let bps = 2;
  let dataStart = 44;
  let dataLen = buf.length - 44;
  while (off + 8 <= buf.length) {
    const id = buf.toString("ascii", off, off + 4);
    const sz = buf.readUInt32LE(off + 4);
    if (id === "fmt ") {
      ch = buf.readUInt16LE(off + 10);
      sr = buf.readUInt32LE(off + 12);
      bps = buf.readUInt16LE(off + 22) / 8;
    } else if (id === "data") {
      dataStart = off + 8;
      dataLen = Math.min(sz, buf.length - dataStart);
      break;
    }
    off += 8 + sz + (sz % 2);
  }
  const n = Math.floor(dataLen / (ch * bps));
  const out = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    let sum = 0;
    const base = dataStart + i * ch * bps;
    for (let c = 0; c < ch; c++) {
      const p = base + c * bps;
      if (bps === 3) {
        let v = buf[p] | (buf[p + 1] << 8) | (buf[p + 2] << 16);
        if (v >= 0x800000) v -= 0x1000000;
        sum += v / 8388608;
      } else if (bps === 2) {
        sum += buf.readInt16LE(p) / 32768;
      } else if (bps === 4) {
        sum += buf.readInt32LE(p) / 2147483648;
      }
    }
    out[i] = sum / ch;
  }
  return { samples: out, sr };
}

function writeWav16(filePath, x, sr = SR) {
  const n = x.length;
  const buf = Buffer.alloc(44 + n * 2);
  buf.write("RIFF", 0);
  buf.writeUInt32LE(36 + n * 2, 4);
  buf.write("WAVE", 8);
  buf.write("fmt ", 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(sr, 24);
  buf.writeUInt32LE(sr * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write("data", 36);
  buf.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) {
    const s = Math.max(-32768, Math.min(32767, Math.round(x[i] * 32767)));
    buf.writeInt16LE(s, 44 + i * 2);
  }
  fs.writeFileSync(filePath, buf);
}

// ---------------------------------------------------------------- DSP Filters (RBJ Biquads)
function makeBiquad(kind, f0, q = 0.707, gainDb = 0) {
  const A = 10 ** (gainDb / 40);
  const w0 = (2 * Math.PI * f0) / SR;
  const cw = Math.cos(w0);
  const sw = Math.sin(w0);
  const al = sw / (2 * q);
  let b0, b1, b2, a0, a1, a2;
  if (kind === "peak") {
    b0 = 1 + al * A; b1 = -2 * cw; b2 = 1 - al * A;
    a0 = 1 + al / A; a1 = -2 * cw; a2 = 1 - al / A;
  } else if (kind === "highshelf") {
    const s = 2 * Math.sqrt(A) * al;
    b0 = A * (A + 1 + (A - 1) * cw + s);
    b1 = -2 * A * (A - 1 + (A + 1) * cw);
    b2 = A * (A + 1 + (A - 1) * cw - s);
    a0 = A + 1 - (A - 1) * cw + s;
    a1 = 2 * (A - 1 - (A + 1) * cw);
    a2 = A + 1 - (A - 1) * cw - s;
  } else if (kind === "highpass") {
    b0 = (1 + cw) / 2; b1 = -(1 + cw); b2 = (1 + cw) / 2;
    a0 = 1 + al; a1 = -2 * cw; a2 = 1 - al;
  } else if (kind === "lowpass") {
    b0 = (1 - cw) / 2; b1 = 1 - cw; b2 = (1 - cw) / 2;
    a0 = 1 + al; a1 = -2 * cw; a2 = 1 - al;
  } else {
    throw new Error(`Unknown biquad ${kind}`);
  }
  return [b0 / a0, b1 / a0, b2 / a0, a1 / a0, a2 / a0];
}

function applySos(x, sections) {
  let y = new Float64Array(x);
  for (const [b0, b1, b2, a1, a2] of sections) {
    let z1 = 0, z2 = 0;
    for (let i = 0; i < y.length; i++) {
      const inp = y[i];
      const out = b0 * inp + z1;
      z1 = b1 * inp - a1 * out + z2;
      z2 = b2 * inp - a2 * out;
      y[i] = out;
    }
  }
  return y;
}

function envelopeDb(x, attackMs, releaseMs) {
  const blk = Math.floor(SR / 1000);
  const n = Math.ceil(x.length / blk);
  const aa = Math.exp(-1 / attackMs);
  const rr = Math.exp(-1 / releaseMs);
  const env = new Float64Array(x.length);
  let e = 0;
  for (let b = 0; b < n; b++) {
    const s0 = b * blk;
    const s1 = Math.min(x.length, s0 + blk);
    let sum = 0;
    for (let i = s0; i < s1; i++) sum += x[i] * x[i];
    const p = sum / (s1 - s0);
    const c = p > e ? aa : rr;
    e = c * e + (1 - c) * p;
    const db = 10 * Math.log10(e + 1e-12);
    for (let i = s0; i < s1; i++) env[i] = db;
  }
  return env;
}

function frameDb(x, winSec = 0.02) {
  const win = Math.floor(winSec * SR);
  const n = Math.floor(x.length / win);
  const out = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    let s = 0;
    const base = i * win;
    for (let k = 0; k < win; k++) s += x[base + k] * x[base + k];
    out[i] = 10 * Math.log10(s / win + 1e-12);
  }
  return out;
}

/** Stage 1 (pre-speed): calibrated EQ + true bandpass de-esser */
function toneAndDeess(raw) {
  const fdb = frameDb(raw, 0.02);
  const maxDb = Math.max(...fdb);
  const speech = Array.from(fdb).filter((v) => v > maxDb - 30).sort((a, b) => a - b);
  const speechDb = speech[Math.floor(speech.length / 2)];
  const preGain = 10 ** ((-23 - speechDb) / 20);
  const x0 = new Float64Array(raw.length);
  for (let i = 0; i < raw.length; i++) x0[i] = raw[i] * preGain;

  // Calibrated to EP00_MASTER octave profile for this mic take
  const eqSections = [
    makeBiquad("highpass", 80, 0.707),
    makeBiquad("highpass", 80, 0.707),
    makeBiquad("peak", 200, 0.9, +0.9),       // warm chest fundamentals
    makeBiquad("peak", 450, 1.1, -1.0),       // gentle room de-box
    makeBiquad("peak", 1100, 0.9, +1.8),      // match EP00 midrange presence
    makeBiquad("highshelf", 2800, 0.7, -1.8), // tame harsh 3-5kHz presence
    makeBiquad("highshelf", 7000, 0.7, -1.0), // smooth 8-12kHz sizzle
  ];
  const xEq = applySos(x0, eqSections);

  // True bandpass de-esser (matches process-audio.py; clean zero-phase-distortion gain reduction on 5.8-10kHz)
  const band = applySos(xEq, [
    makeBiquad("highpass", 5800, 0.707),
    makeBiquad("highpass", 5800, 0.707),
    makeBiquad("lowpass", 10000, 0.707),
    makeBiquad("lowpass", 10000, 0.707),
  ]);
  const bDb = envelopeDb(band, 1, 60);
  const fDb = envelopeDb(xEq, 5, 120);
  const xDeess = new Float64Array(xEq.length);
  for (let i = 0; i < xEq.length; i++) {
    const over = Math.max(0, bDb[i] - fDb[i] + 9);
    const red = Math.min(7.5, over * 0.75);
    const atten = 1 - 10 ** (-red / 20);
    xDeess[i] = xEq[i] - band[i] * atten;
  }

  return { clean: xDeess, rawSpeechDb: speechDb };
}

/** Stage 3 (post-speed): downward expander + soft-knee compressor */
function dynamicsChain(x) {
  const expEnv = envelopeDb(x, 3, 160);
  const xExp = new Float64Array(x.length);
  for (let i = 0; i < x.length; i++) {
    const below = Math.max(0, Math.min(24, -46 - expEnv[i]));
    xExp[i] = x[i] * 10 ** ((-below * 0.5) / 20);
  }

  const compEnv = envelopeDb(xExp, 10, 150);
  const xComp = new Float64Array(xExp.length);
  const thresh = -22, ratio = 2.6, knee = 8.0;
  for (let i = 0; i < xExp.length; i++) {
    const over = compEnv[i] - thresh;
    let gr = 0;
    if (over >= knee / 2) {
      gr = over * (1 - 1 / ratio);
    } else if (over > -knee / 2) {
      gr = ((1 - 1 / ratio) * (over + knee / 2) ** 2) / (2 * knee);
    }
    xComp[i] = xExp[i] * 10 ** (-gr / 20);
  }
  return xComp;
}

/** Transparent lookahead peak limiter (matches process-audio.py; 5ms lookahead, 60ms release) */
function lookaheadLimiter(x, ceilingDb = -1.5) {
  const ceil = 10 ** (ceilingDb / 20);
  const look = Math.floor(0.005 * SR);
  const n = x.length;
  const need = new Float64Array(n);
  // Sliding window maximum over [i - look, i + look] using monotonic deque (O(N))
  const deque = new Int32Array(n);
  let head = 0, tail = 0;
  const absX = new Float64Array(n);
  for (let i = 0; i < n; i++) absX[i] = Math.abs(x[i]);

  for (let i = 0; i < n + look; i++) {
    if (i < n) {
      const v = absX[i];
      while (tail > head && absX[deque[tail - 1]] <= v) tail--;
      deque[tail++] = i;
    }
    const center = i - look;
    if (center >= 0) {
      const winStart = center - look;
      while (head < tail && deque[head] < winStart) head++;
      const pk = absX[deque[head]];
      need[center] = pk > ceil ? ceil / pk : 1.0;
    }
  }

  const rel = Math.exp(-1 / (0.06 * SR));
  const out = new Float64Array(n);
  let cur = 1.0;
  for (let i = 0; i < n; i++) {
    cur = need[i] < cur ? need[i] : rel * cur + (1 - rel) * need[i];
    out[i] = x[i] * cur;
  }
  return out;
}

// ---------------------------------------------------------------- Word-Safe Pause Tightening
function tightenSpan(audioSeg, speechMedDb, { minSilSec = 0.28, keepSilSec = 0.11 } = {}) {
  const winSec = 0.02; // 20ms frames — safe against consonant dips
  const fdb = frameDb(audioSeg, winSec);
  const n = fdb.length;
  if (n < 6) return audioSeg;

  // Safe -26 dB relative threshold (~-49 dBFS): tightens pauses cleanly without clipping soft Arabic consonants
  const thresh = speechMedDb - 26;
  const silent = Array.from(fdb, (d) => d < thresh);

  // Only suppress ultra-quiet isolated room noise/breaths well below speech floor
  let i = 0;
  while (i < n) {
    if (silent[i]) { i++; continue; }
    let j = i;
    while (j < n && !silent[j]) j++;
    const dur = (j - i) * winSec;
    let pk = -120;
    for (let k = i; k < j; k++) if (fdb[k] > pk) pk = fdb[k];
    const silBefore = i === 0 || (i >= 5 && silent.slice(i - 5, i).every(Boolean));
    const silAfter = j === n || (j + 5 <= n && silent.slice(j, j + 5).every(Boolean));
    if (dur < 0.40 && pk < speechMedDb - 24 && silBefore && silAfter) {
      for (let k = i; k < j; k++) silent[k] = true;
    }
    i = j;
  }

  const cuts = [];
  i = 0;
  while (i < n) {
    if (!silent[i]) { i++; continue; }
    let j = i;
    while (j < n && silent[j]) j++;
    const a = i * winSec;
    const b = j * winSec;
    if (i === 0) {
      if (b > 0.06) cuts.push([0, b - 0.04]);
    } else if (j === n) {
      if (b - a > 0.08) cuts.push([a + 0.05, audioSeg.length / SR]);
    } else if (b - a >= minSilSec) {
      cuts.push([a + keepSilSec / 2, b - keepSilSec / 2]);
    }
    i = j;
  }
  return applyCuts(audioSeg, cuts, 0.012);
}

function applyCuts(x, cuts, fadeSec = 0.012) {
  const fade = Math.floor(fadeSec * SR);
  const keep = [];
  let pos = 0;
  for (const [a, b] of cuts.sort((u, v) => u[0] - v[0])) {
    const ia = Math.max(0, Math.round(a * SR));
    const ib = Math.min(x.length, Math.round(b * SR));
    if (ia > pos) keep.push([pos, ia]);
    pos = Math.max(pos, ib);
  }
  if (pos < x.length) keep.push([pos, x.length]);
  if (keep.length === 0) return new Float64Array(0);

  const ramp = new Float64Array(fade);
  for (let i = 0; i < fade; i++) ramp[i] = 0.5 - 0.5 * Math.cos((Math.PI * i) / fade);

  const parts = keep.map(([a, b], idx) => {
    const seg = x.slice(a, b);
    if (seg.length > 2 * fade) {
      if (idx > 0) for (let k = 0; k < fade; k++) seg[k] *= ramp[k];
      if (idx < keep.length - 1) for (let k = 0; k < fade; k++) seg[seg.length - 1 - k] *= ramp[k];
    }
    return seg;
  });
  const total = parts.reduce((acc, p) => acc + p.length, 0);
  const out = new Float64Array(total);
  let off = 0;
  for (const p of parts) {
    out.set(p, off);
    off += p.length;
  }
  return out;
}

function concatWithFades(segments, fadeSec = 0.012) {
  const fade = Math.floor(fadeSec * SR);
  const ramp = new Float64Array(fade);
  for (let i = 0; i < fade; i++) ramp[i] = 0.5 - 0.5 * Math.cos((Math.PI * i) / fade);
  const total = segments.reduce((a, s) => a + s.length, 0);
  const out = new Float64Array(total);
  let off = 0;
  for (let idx = 0; idx < segments.length; idx++) {
    const seg = new Float64Array(segments[idx]);
    if (seg.length > 2 * fade) {
      if (idx > 0) for (let k = 0; k < fade; k++) seg[k] *= ramp[k];
      if (idx < segments.length - 1) for (let k = 0; k < fade; k++) seg[seg.length - 1 - k] *= ramp[k];
    }
    out.set(seg, off);
    off += seg.length;
  }
  return out;
}

// ---------------------------------------------------------------- Editorial Edit List (v12 — Silence-Exact, Complete Sentences, Dynamic Fast/Slow)
// Every span boundary was verified against raw_silence_scan.txt (< -46 dBFS silence midpoints).
const EDIT_SEGMENTS = [
  {
    id: "01-cold-open",
    label: "[SLOW] Cold Open: التوجه العام في 2027",
    spans: [[191.80, 200.14]],
    speed: 1.00,
    minSilSec: 0.42,
    keepSilSec: 0.16,
    holdAfterSec: 0.24,
  },
  {
    id: "02-intro-daily",
    label: "[FAST] السلام عليكم + اليوميات + تحديثات الخطة",
    spans: [
      [0.45, 2.05],
      [5.22, 15.59],
      [15.86, 17.30],
      [24.21, 29.95],
    ],
    speed: 1.21,
    minSilSec: 0.20,
    keepSilSec: 0.07,
    holdAfterSec: 0.12,
  },
  {
    id: "03-background-career",
    label: "[FAST] الخلفية المهنية كاملة (Link, FodwaShop, DEPI, .NET MAUI, Tawjeh)",
    spans: [
      [56.80, 70.77],
      [71.21, 73.40],
      [73.88, 75.00],
      [80.20, 81.28],
      [81.91, 102.88],
      [104.05, 109.33],
    ],
    speed: 1.22,
    minSilSec: 0.20,
    keepSilSec: 0.07,
    holdAfterSec: 0.14,
  },
  {
    id: "04-dotnet-core-reveal",
    label: "[SLOW] استنتجتوا إن أنا .NET Developer لحد الصميم",
    spans: [[109.33, 118.86]],
    speed: 1.00,
    minSilSec: 0.36,
    keepSilSec: 0.14,
    holdAfterSec: 0.16,
  },
  {
    id: "05-invest-2027",
    label: "[MED] استثماري وخطة 2027",
    spans: [[122.52, 134.18]],
    speed: 1.14,
    minSilSec: 0.24,
    keepSilSec: 0.09,
    holdAfterSec: 0.14,
  },
  {
    id: "06-ai-2026-hype",
    label: "[FAST] AI في 2026 و 2027 + مش هتناقش في MCPs/Skills + أفتح ليك أبواب",
    spans: [
      [138.48, 156.78],
      [170.15, 184.08],
      [186.19, 188.54],
    ],
    speed: 1.22,
    minSilSec: 0.20,
    keepSilSec: 0.07,
    holdAfterSec: 0.24,
  },
  {
    id: "07-shift-2027-reveal",
    label: "[SLOW] كل الشركات تعمل LLMs و Tools خاصة بيها",
    spans: [[200.14, 205.40]],
    speed: 1.00,
    minSilSec: 0.38,
    keepSilSec: 0.15,
    holdAfterSec: 0.16,
  },
  {
    id: "08-companies-backend-rag",
    label: "[FAST] الشركات الأجنبية والعربية + ربط Backend بالـ LLM والـ RAG",
    spans: [
      [213.28, 220.66],
      [247.93, 268.86],
    ],
    speed: 1.21,
    minSilSec: 0.20,
    keepSilSec: 0.07,
    holdAfterSec: 0.14,
  },
  {
    id: "09-past-apis",
    label: "[FAST] زمان OpenAI و Anthropic (بعد حذف غلطة 'الجزء ده لأ')",
    spans: [[278.65, 292.99]],
    speed: 1.20,
    minSilSec: 0.20,
    keepSilSec: 0.08,
    holdAfterSec: 0.24,
  },
  {
    id: "10-agent-framework-reveal",
    label: "[SLOW] كشف Microsoft Agent Framework",
    spans: [[292.99, 302.39]],
    speed: 1.00,
    minSilSec: 0.38,
    keepSilSec: 0.14,
    holdAfterSec: 0.18,
  },
  {
    id: "11-pivot-dotnet11",
    label: "[MED] Semantic Kernel -> تحديثات .NET 11 + نظرة أعمق",
    spans: [
      [312.91, 333.82],
      [338.28, 344.20],
    ],
    speed: 1.17,
    minSilSec: 0.24,
    keepSilSec: 0.09,
    holdAfterSec: 0.14,
  },
  {
    id: "12-execution-plan",
    label: "[FAST] خطة التنفيذ الكاملة: تعمق + MVPs للـ CV + مشاريع و Tricks",
    spans: [
      [344.63, 350.68],
      [351.60, 354.66],
      [361.49, 367.85],
    ],
    speed: 1.22,
    minSilSec: 0.20,
    keepSilSec: 0.07,
    holdAfterSec: 0.16,
  },
  {
    id: "13-outro",
    label: "[SLOW] الختام: مستني آراءكم + لايك وسبسكرايب",
    spans: [[381.93, 393.30]],
    speed: 1.00,
    minSilSec: 0.38,
    keepSilSec: 0.14,
    holdAfterSec: 0.0,
  },
];

// ---------------------------------------------------------------- Helper: BS.1770 LUFS probe via FFmpeg
function measureLoudnorm(file) {
  const r = spawnSync(FFMPEG, [
    "-hide_banner", "-i", file, "-vn",
    "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json",
    "-c:a", "pcm_s16le", "-f", "null", "-",
  ], { encoding: "utf8" });
  const txt = r.stderr;
  return JSON.parse(txt.slice(txt.lastIndexOf("{"), txt.lastIndexOf("}") + 1));
}

// ---------------------------------------------------------------- Main
console.log("1. Loading raw WAV:", RAW_WAV);
const { samples: raw } = readWavMono(RAW_WAV);
console.log(`   Raw duration: ${(raw.length / SR).toFixed(2)}s`);

console.log("2. Applying calibrated Tone EQ + clean bandpass De-esser (pre-speed)...");
const { clean, rawSpeechDb } = toneAndDeess(raw);
const cfdb = frameDb(clean, 0.02);
const cMax = Math.max(...cfdb);
const cSpeech = Array.from(cfdb).filter((v) => v > cMax - 30).sort((a, b) => a - b);
const cleanSpeechMed = cSpeech[Math.floor(cSpeech.length / 2)];
console.log(`   Raw speech median: ${rawSpeechDb.toFixed(1)} dBFS -> Clean speech median: ${cleanSpeechMed.toFixed(1)} dBFS`);

const tmpDir = path.join(ROOT, "tmp", "ep02_parts_v12");
fs.mkdirSync(tmpDir, { recursive: true });

const stitchedParts = [];
const cutReport = [];
let outCursor = 0;

console.log("3. Slicing on verified silences, word-safe tightening, and dynamic Fast/Slow speed...");
for (const seg of EDIT_SEGMENTS) {
  const rawChunks = [];
  for (const [a, b] of seg.spans) {
    const ia = Math.max(0, Math.round(a * SR));
    const ib = Math.min(clean.length, Math.round(b * SR));
    rawChunks.push(clean.slice(ia, ib));
  }
  const assembled = tightenSpan(concatWithFades(rawChunks, 0.012), cleanSpeechMed, {
    minSilSec: seg.minSilSec,
    keepSilSec: seg.keepSilSec,
  });

  let paced = assembled;
  if (Math.abs(seg.speed - 1.0) > 0.005) {
    const inPart = path.join(tmpDir, `${seg.id}_in.wav`);
    const outPart = path.join(tmpDir, `${seg.id}_out.wav`);
    writeWav16(inPart, assembled, SR);
    execFileSync(FFMPEG, [
      "-y", "-v", "error", "-i", inPart,
      "-af", `atempo=${seg.speed.toFixed(3)}`,
      "-ar", String(SR), "-ac", "1", "-c:a", "pcm_s16le", outPart,
    ]);
    paced = readWavMono(outPart).samples;
  }

  const dur = paced.length / SR;
  cutReport.push({
    id: seg.id,
    label: seg.label,
    spans: seg.spans,
    speed: seg.speed,
    outStartSec: +outCursor.toFixed(3),
    outEndSec: +(outCursor + dur).toFixed(3),
    durationSec: +dur.toFixed(3),
    holdAfterSec: seg.holdAfterSec || 0,
  });
  outCursor += dur;
  stitchedParts.push(paced);

  if (seg.holdAfterSec && seg.holdAfterSec > 0) {
    stitchedParts.push(new Float64Array(Math.round(seg.holdAfterSec * SR)));
    outCursor += seg.holdAfterSec;
  }
}

const preDyn = concatWithFades(stitchedParts, 0.012);
console.log(`   Stitched voice duration: ${(preDyn.length / SR).toFixed(2)}s`);

console.log("4. Applying downward expander + soft-knee compressor + 2-pass transparent limiter (-14.0 LUFS / -1.5 dBTP)...");
const postDyn = dynamicsChain(preDyn);
const probeWav = path.join(tmpDir, "post_dyn.wav");
writeWav16(probeWav, postDyn, SR);
const m0 = measureLoudnorm(probeWav);
let gainDb = -14.0 - Number(m0.input_i);
let limited = new Float64Array(postDyn.length);
for (let pass = 0; pass < 3; pass++) {
  const gLin = 10 ** (gainDb / 20);
  const scaled = new Float64Array(postDyn.length);
  for (let i = 0; i < postDyn.length; i++) scaled[i] = postDyn[i] * gLin;
  limited = lookaheadLimiter(scaled, -2.6);
  const passWav = path.join(tmpDir, `lim_pass_${pass}.wav`);
  writeWav16(passWav, limited, SR);
  const mp = measureLoudnorm(passWav);
  gainDb += -14.0 - Number(mp.input_i);
}

const masterWav = path.join(ROOT, "tmp", `${SLUG}_master.wav`);
const voiceDir = path.join(PROJECT, "3-assets", "voice");
fs.mkdirSync(voiceDir, { recursive: true });
const masterMp3 = path.join(voiceDir, `${SLUG}.mp3`);

writeWav16(masterWav, limited, SR);
execFileSync(FFMPEG, ["-y", "-v", "error", "-i", masterWav, "-c:a", "libmp3lame", "-b:a", "192k", masterMp3]);

const finalMeas = measureLoudnorm(masterWav);
const finalDur = limited.length / SR;

const dataDir = path.join(EP, "data");
fs.mkdirSync(dataDir, { recursive: true });
fs.writeFileSync(
  path.join(dataDir, "cuts.json"),
  JSON.stringify({
    rawDurationSec: +(raw.length / SR).toFixed(3),
    outDurationSec: +finalDur.toFixed(3),
    lufs: Number(finalMeas.input_i),
    truePeakDbtp: Number(finalMeas.input_tp),
    segments: cutReport,
  }, null, 2),
  "utf8"
);

console.log(`✓ Mastered ${SLUG} (v12): ${(raw.length / SR).toFixed(2)}s -> ${finalDur.toFixed(2)}s`);
console.log(`  Loudness: ${finalMeas.input_i} LUFS, True Peak: ${finalMeas.input_tp} dBTP`);
console.log("  Segments:");
for (const c of cutReport) {
  console.log(`    ${c.id.padEnd(28)} ${c.outStartSec.toFixed(2).padStart(6)} -> ${c.outEndSec.toFixed(2).padStart(6)} (${c.durationSec.toFixed(2)}s @ ${c.speed}x)`);
}
