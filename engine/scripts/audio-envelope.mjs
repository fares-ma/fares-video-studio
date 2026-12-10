// Voice loudness per video frame -> src/data/envelopes/<slug>.json
// Drives the mascot lip-flap and the PNGtuber head bob.
//
// Usage: node scripts/audio-envelope.mjs <slug | path/to/audio> [--fps 30]
//        (a slug reads 3-assets/voice/<slug>.mp3; run from engine/)
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

function ffmpegBin() {
  const dir = path.resolve("node_modules/@remotion");
  for (const e of fs.existsSync(dir) ? fs.readdirSync(dir) : []) {
    if (!e.startsWith("compositor-")) continue;
    for (const n of ["ffmpeg.exe", "ffmpeg"]) {
      const p = path.join(dir, e, n);
      if (fs.existsSync(p)) return p;
    }
  }
  return "ffmpeg";
}

const args = process.argv.slice(2);
const arg = args.find((a) => !a.startsWith("--"));
const input = arg && !path.extname(arg) ? path.resolve("../3-assets/voice", `${arg}.mp3`) : arg;
const fps = Number(args[args.indexOf("--fps") + 1]) || 30;
if (!input) {
  console.error("Usage: node scripts/audio-envelope.mjs <slug | audio> [--fps 30]");
  process.exit(1);
}

const SR = 16000;
// Remotion's bundled ffmpeg has no raw muxer -> decode to a temp WAV and skip the header
const tmpWav = path.resolve("tmp", `envelope_${process.pid}.wav`);
fs.mkdirSync(path.dirname(tmpWav), { recursive: true });
execFileSync(ffmpegBin(), ["-y", "-v", "error", "-i", input, "-ac", "1", "-ar", String(SR), "-c:a", "pcm_s16le", tmpWav]);
const wav = fs.readFileSync(tmpWav);
fs.unlinkSync(tmpWav);
let off = 12;
let dataStart = 44;
let dataLen = wav.length - 44;
while (off + 8 <= wav.length) {
  const id = wav.toString("ascii", off, off + 4);
  const size = wav.readUInt32LE(off + 4);
  if (id === "data") {
    dataStart = off + 8;
    dataLen = Math.min(size, wav.length - dataStart);
    break;
  }
  off += 8 + size + (size % 2);
}
const samples = new Int16Array(wav.buffer.slice(wav.byteOffset + dataStart, wav.byteOffset + dataStart + dataLen - (dataLen % 2)));
const hop = SR / fps;
const frames = Math.ceil(samples.length / hop);

const db = new Float32Array(frames);
for (let f = 0; f < frames; f++) {
  const a = Math.floor(f * hop);
  const b = Math.min(samples.length, Math.floor((f + 1) * hop));
  let sum = 0;
  for (let i = a; i < b; i++) sum += (samples[i] / 32768) ** 2;
  db[f] = 10 * Math.log10(sum / Math.max(1, b - a) + 1e-10);
}

// Mouth openness follows syllables, not overall level: the mastered voice is
// heavily compressed, so measure each frame against the local floor (quietest
// frame within +-6 frames = the gaps between syllables) and gate out silence.
const sorted = Array.from(db).sort((x, y) => x - y);
const peak = sorted[Math.floor(sorted.length * 0.97)];
const gate = peak - 30;
const values = Array.from(db, (d, f) => {
  if (d < gate) return 0;
  let localFloor = d;
  for (let k = Math.max(0, f - 6); k <= Math.min(frames - 1, f + 6); k++) localFloor = Math.min(localFloor, db[k]);
  const syllable = Math.max(0, Math.min(1, (d - localFloor) / 14));
  const level = Math.max(0, Math.min(1, (d - gate) / 30));
  return Math.round(Math.min(1, 0.75 * syllable + 0.35 * level ** 2) * 1000) / 1000;
});

const slug = path.basename(input, path.extname(input));
const out = path.resolve("src/data/envelopes", `${slug}.json`);
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, JSON.stringify({ fps, values }));
console.log(`Envelope: ${frames} frames @ ${fps}fps (peak ${peak.toFixed(1)} dB) -> ${out}`);
