import fs from "node:fs";
import path from "node:path";

const OUT_DIR = path.resolve("public/sfx");
const SAMPLE_RATE = 44100;

function writeWav(filePath, samples) {
  const numSamples = samples.length;
  const dataSize = numSamples * 2; // mono 16-bit PCM
  const buf = Buffer.alloc(44 + dataSize);

  buf.write("RIFF", 0);
  buf.writeUInt32LE(36 + dataSize, 4);
  buf.write("WAVE", 8);
  buf.write("fmt ", 12);
  buf.writeUInt32LE(16, 16); // PCM chunk size
  buf.writeUInt16LE(1, 20); // PCM format
  buf.writeUInt16LE(1, 22); // mono
  buf.writeUInt32LE(SAMPLE_RATE, 24);
  buf.writeUInt32LE(SAMPLE_RATE * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write("data", 36);
  buf.writeUInt32LE(dataSize, 40);

  for (let i = 0; i < numSamples; i++) {
    const clamped = Math.max(-0.98, Math.min(0.98, samples[i]));
    buf.writeInt16LE(Math.round(clamped * 32767), 44 + i * 2);
  }

  fs.writeFileSync(filePath, buf);
}

function makeNoiseGenerator(seed = 42) {
  let b0 = 0, b1 = 0, b2 = 0;
  let s = seed >>> 0;
  const white = () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return (s / 4294967296) * 2 - 1;
  };
  const pink = () => {
    const w = white();
    b0 = 0.99765 * b0 + w * 0.099046;
    b1 = 0.963 * b1 + w * 0.2965164;
    b2 = 0.57 * b2 + w * 1.0526913;
    return (b0 + b1 + b2 + w * 0.1848) * 0.22;
  };
  return { white, pink };
}

// Simple biquad bandpass filter
function bandPass(samples, centerHz, q) {
  const out = new Float32Array(samples.length);
  const w0 = (2 * Math.PI * centerHz) / SAMPLE_RATE;
  const alpha = Math.sin(w0) / (2 * q);
  const b0 = alpha;
  const b1 = 0;
  const b2 = -alpha;
  const a0 = 1 + alpha;
  const a1 = -2 * Math.cos(w0);
  const a2 = 1 - alpha;

  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < samples.length; i++) {
    const x0 = samples[i];
    const y0 = (b0 * x0 + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0;
    out[i] = y0;
    x2 = x1; x1 = x0;
    y2 = y1; y1 = y0;
  }
  return out;
}

function normalize(samples, targetPeak = 0.85) {
  let peak = 0;
  for (let i = 0; i < samples.length; i++) {
    peak = Math.max(peak, Math.abs(samples[i]));
  }
  if (peak < 1e-6) return samples;
  const gain = targetPeak / peak;
  for (let i = 0; i < samples.length; i++) samples[i] *= gain;
  return samples;
}

function genSoftWhoosh() {
  const dur = 0.34;
  const n = Math.floor(SAMPLE_RATE * dur);
  const { pink } = makeNoiseGenerator(101);
  const raw = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / n;
    const env = Math.sin(Math.PI * Math.pow(t, 0.75)) * (1 - 0.25 * t);
    raw[i] = pink() * env;
  }
  return normalize(bandPass(raw, 620, 0.9), 0.72);
}

function genWhipWhoosh() {
  const dur = 0.22;
  const n = Math.floor(SAMPLE_RATE * dur);
  const { pink } = makeNoiseGenerator(202);
  const raw = new Float32Array(n);
  let phase = 0;
  for (let i = 0; i < n; i++) {
    const t = i / n;
    const env = Math.pow(Math.sin(Math.PI * t), 1.3);
    const freq = 220 + 680 * Math.sin(Math.PI * t);
    phase += (2 * Math.PI * freq) / SAMPLE_RATE;
    raw[i] = (pink() * 0.8 + Math.sin(phase) * 0.22) * env;
  }
  return normalize(bandPass(raw, 950, 1.1), 0.78);
}

function genSubtlePop() {
  const dur = 0.11;
  const n = Math.floor(SAMPLE_RATE * dur);
  const out = new Float32Array(n);
  let phase = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const u = i / n;
    const freq = 260 + 460 * Math.exp(-t * 48);
    phase += (2 * Math.PI * freq) / SAMPLE_RATE;
    const attack = Math.min(1, i / (SAMPLE_RATE * 0.004));
    const decay = Math.exp(-t * 38);
    out[i] = Math.sin(phase) * attack * decay * (1 - u * 0.15);
  }
  return normalize(out, 0.78);
}

function genUiClick() {
  const dur = 0.06;
  const n = Math.floor(SAMPLE_RATE * dur);
  const out = new Float32Array(n);
  const { white } = makeNoiseGenerator(303);
  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const tone = Math.sin(2 * Math.PI * 1650 * t) * 0.65 + Math.sin(2 * Math.PI * 2900 * t) * 0.35;
    const env = Math.exp(-t * 110);
    const transient = white() * Math.exp(-t * 260) * 0.35;
    out[i] = (tone * env + transient);
  }
  return normalize(out, 0.74);
}

function genPaperRustle() {
  const dur = 0.25;
  const n = Math.floor(SAMPLE_RATE * dur);
  const { white } = makeNoiseGenerator(404);
  const raw = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / n;
    const flutter = 0.65 + 0.35 * Math.sin(2 * Math.PI * 22 * t);
    const env = Math.sin(Math.PI * t) * flutter;
    raw[i] = white() * env;
  }
  return normalize(bandPass(raw, 2800, 1.4), 0.62);
}

function genChimeSoft() {
  const dur = 0.62;
  const n = Math.floor(SAMPLE_RATE * dur);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const attack = Math.min(1, i / (SAMPLE_RATE * 0.008));
    const n1 = Math.sin(2 * Math.PI * 587.33 * t) * Math.exp(-t * 6.5); // D5
    const n2 = (t > 0.06 ? Math.sin(2 * Math.PI * 880.0 * (t - 0.06)) * Math.exp(-(t - 0.06) * 5.8) : 0); // A5
    const shimmer = Math.sin(2 * Math.PI * 1760 * t) * Math.exp(-t * 14) * 0.14;
    out[i] = (n1 * 0.55 + n2 * 0.55 + shimmer) * attack;
  }
  return normalize(out, 0.72);
}

function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const files = [
    ["soft_whoosh.wav", genSoftWhoosh()],
    ["whip_whoosh.wav", genWhipWhoosh()],
    ["subtle_pop.wav", genSubtlePop()],
    ["ui_click.wav", genUiClick()],
    ["paper_rustle.wav", genPaperRustle()],
    ["chime_soft.wav", genChimeSoft()],
  ];

  for (const [name, samples] of files) {
    const target = path.join(OUT_DIR, name);
    writeWav(target, samples);
    const sizeKB = Math.round(fs.statSync(target).size / 1024);
    console.log(`Generated ${name} (${sizeKB} KB)`);
  }
}

main();
