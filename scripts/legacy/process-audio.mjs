import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

function resolveFfmpegBinary() {
  const winCandidate = path.resolve("node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe");
  if (fs.existsSync(winCandidate)) return winCandidate;

  const remotionDir = path.resolve("node_modules/@remotion");
  if (fs.existsSync(remotionDir)) {
    for (const entry of fs.readdirSync(remotionDir)) {
      if (!entry.startsWith("compositor-")) continue;
      for (const name of ["ffmpeg.exe", "ffmpeg"]) {
        const candidate = path.join(remotionDir, entry, name);
        if (fs.existsSync(candidate)) return candidate;
      }
    }
  }
  return "ffmpeg";
}

function readWavFloat32(wavPath) {
  const buf = fs.readFileSync(wavPath);
  let offset = 12;
  let sampleRate = 44100;
  let numChannels = 1;
  let bitsPerSample = 16;
  let dataOffset = 0;
  let dataSize = 0;

  while (offset + 8 <= buf.length) {
    const id = buf.toString("ascii", offset, offset + 4);
    const size = buf.readUInt32LE(offset + 4);
    if (id === "fmt ") {
      numChannels = buf.readUInt16LE(offset + 10);
      sampleRate = buf.readUInt32LE(offset + 12);
      bitsPerSample = buf.readUInt16LE(offset + 22);
    } else if (id === "data") {
      dataOffset = offset + 8;
      dataSize = size;
      break;
    }
    offset += 8 + size + (size % 2);
  }

  const bytesPerSample = bitsPerSample / 8;
  const totalFrames = Math.floor(dataSize / (bytesPerSample * numChannels));
  const samples = new Float32Array(totalFrames);
  for (let i = 0; i < totalFrames; i++) {
    let sum = 0;
    for (let c = 0; c < numChannels; c++) {
      const p = dataOffset + (i * numChannels + c) * bytesPerSample;
      sum += buf.readInt16LE(p) / 32768;
    }
    samples[i] = sum / numChannels;
  }
  return { samples, sampleRate };
}

function writeWav16(wavPath, samples, sampleRate) {
  const dataSize = samples.length * 2;
  const buf = Buffer.alloc(44 + dataSize);
  buf.write("RIFF", 0);
  buf.writeUInt32LE(36 + dataSize, 4);
  buf.write("WAVE", 8);
  buf.write("fmt ", 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(sampleRate, 24);
  buf.writeUInt32LE(sampleRate * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write("data", 36);
  buf.writeUInt32LE(dataSize, 40);
  for (let i = 0; i < samples.length; i++) {
    const clamped = Math.max(-0.99, Math.min(0.99, samples[i]));
    buf.writeInt16LE(Math.round(clamped * 32767), 44 + i * 2);
  }
  fs.writeFileSync(wavPath, buf);
}

function applyBiquad(samples, b0, b1, b2, a0, a1, a2) {
  const out = new Float32Array(samples.length);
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

function highPass(samples, sr, freq = 85, q = 0.707) {
  const w0 = (2 * Math.PI * freq) / sr;
  const c = Math.cos(w0);
  const alpha = Math.sin(w0) / (2 * q);
  return applyBiquad(samples, (1 + c) / 2, -(1 + c), (1 + c) / 2, 1 + alpha, -2 * c, 1 - alpha);
}

function notchFilter(samples, sr, freq, q = 8) {
  const w0 = (2 * Math.PI * freq) / sr;
  const c = Math.cos(w0);
  const alpha = Math.sin(w0) / (2 * q);
  return applyBiquad(samples, 1, -2 * c, 1, 1 + alpha, -2 * c, 1 - alpha);
}

function peakingEq(samples, sr, freq, q, gainDb) {
  const A = Math.pow(10, gainDb / 40);
  const w0 = (2 * Math.PI * freq) / sr;
  const c = Math.cos(w0);
  const alpha = Math.sin(w0) / (2 * q);
  return applyBiquad(
    samples,
    1 + alpha * A,
    -2 * c,
    1 - alpha * A,
    1 + alpha / A,
    -2 * c,
    1 - alpha / A
  );
}

function highShelf(samples, sr, freq, gainDb) {
  const A = Math.pow(10, gainDb / 40);
  const w0 = (2 * Math.PI * freq) / sr;
  const c = Math.cos(w0);
  const s = Math.sin(w0);
  const alpha = (s / 2) * Math.sqrt((A + 1 / A) * (1 / 0.9 - 1) + 2);
  const twoSqrtAAlpha = 2 * Math.sqrt(A) * alpha;
  return applyBiquad(
    samples,
    A * (A + 1 + (A - 1) * c + twoSqrtAAlpha),
    -2 * A * (A - 1 + (A + 1) * c),
    A * (A + 1 + (A - 1) * c - twoSqrtAAlpha),
    A + 1 - (A - 1) * c + twoSqrtAAlpha,
    2 * (A - 1 - (A + 1) * c),
    A + 1 - (A - 1) * c - twoSqrtAAlpha
  );
}

function fftInPlace(re, im, inverse = false) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) {
      j ^= bit;
    }
    j ^= bit;
    if (i < j) {
      const tr = re[i]; re[i] = re[j]; re[j] = tr;
      const ti = im[i]; im[i] = im[j]; im[j] = ti;
    }
  }

  const sign = inverse ? 1 : -1;
  for (let len = 2; len <= n; len <<= 1) {
    const half = len >> 1;
    const ang = (sign * 2 * Math.PI) / len;
    const wlenRe = Math.cos(ang);
    const wlenIm = Math.sin(ang);
    for (let i = 0; i < n; i += len) {
      let wRe = 1;
      let wIm = 0;
      for (let j = 0; j < half; j++) {
        const uRe = re[i + j];
        const uIm = im[i + j];
        const vRe = re[i + j + half] * wRe - im[i + j + half] * wIm;
        const vIm = re[i + j + half] * wIm + im[i + j + half] * wRe;
        re[i + j] = uRe + vRe;
        im[i + j] = uIm + vIm;
        re[i + j + half] = uRe - vRe;
        im[i + j + half] = uIm - vIm;
        const nextWRe = wRe * wlenRe - wIm * wlenIm;
        wIm = wRe * wlenIm + wIm * wlenRe;
        wRe = nextWRe;
      }
    }
  }

  if (inverse) {
    for (let i = 0; i < n; i++) {
      re[i] /= n;
      im[i] /= n;
    }
  }
}

function spectralDenoise(samples) {
  const N = 1024;
  const hop = 256;
  const halfBins = N / 2 + 1;
  const hann = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    hann[i] = 0.5 * (1 - Math.cos((2 * Math.PI * i) / N));
  }

  const totalFrames = Math.max(1, Math.ceil(Math.max(0, samples.length - N) / hop) + 1);
  const allFrames = [];
  for (let f = 0; f < totalFrames; f++) {
    const offset = f * hop;
    let sumSq = 0;
    for (let i = 0; i < N; i++) {
      const s = offset + i < samples.length ? samples[offset + i] : 0;
      sumSq += s * s;
    }
    const rms = Math.sqrt(sumSq / N);
    const db = 20 * Math.log10(Math.max(rms, 1e-7));
    if (rms > 1e-6) {
      allFrames.push({ f, rms, db });
    }
  }

  if (allFrames.length === 0) {
    return { samples: new Float32Array(samples), noiseFloorDb: -90 };
  }

  // Prefer genuine room-noise frames (-62 dB to -36 dB) to avoid gated digital silence
  let candidateFrames = allFrames.filter((fr) => fr.db >= -62 && fr.db <= -36);
  if (candidateFrames.length < 15) {
    candidateFrames = allFrames.filter((fr) => fr.db >= -72 && fr.db <= -34);
  }
  if (candidateFrames.length === 0) {
    candidateFrames = [...allFrames];
  }

  candidateFrames.sort((a, b) => a.rms - b.rms);
  const midStart = Math.floor(candidateFrames.length * 0.25);
  const midEnd = Math.min(candidateFrames.length, Math.max(midStart + 15, Math.floor(candidateFrames.length * 0.65)));
  const selectedNoise = candidateFrames.slice(midStart, midEnd);
  const noiseFrameCount = selectedNoise.length;

  const noisePow = new Float32Array(halfBins);
  const re = new Float64Array(N);
  const im = new Float64Array(N);
  let noiseRmsSum = 0;

  for (let n = 0; n < noiseFrameCount; n++) {
    const { f, rms } = selectedNoise[n];
    noiseRmsSum += rms;
    const offset = f * hop;
    for (let i = 0; i < N; i++) {
      const s = offset + i < samples.length ? samples[offset + i] : 0;
      re[i] = s * hann[i];
      im[i] = 0;
    }
    fftInPlace(re, im, false);
    for (let k = 0; k < halfBins; k++) {
      noisePow[k] += re[k] * re[k] + im[k] * im[k];
    }
  }
  for (let k = 0; k < halfBins; k++) {
    noisePow[k] = Math.max((noisePow[k] / noiseFrameCount) * 1.25, 1e-12);
  }
  const noiseFloorDb = 20 * Math.log10(Math.max(noiseRmsSum / noiseFrameCount, 1e-7));

  const out = new Float32Array(samples.length);
  const winNorm = new Float32Array(samples.length);
  const prevGain = new Float32Array(halfBins);
  const prevGamma = new Float32Array(halfBins);
  prevGain.fill(1);
  prevGamma.fill(1);

  const rawGain = new Float32Array(halfBins);
  const smoothGain = new Float32Array(halfBins);
  const alpha = 0.92;
  const minGain = 0.16;

  for (let f = 0; f < totalFrames; f++) {
    const offset = f * hop;
    for (let i = 0; i < N; i++) {
      const s = offset + i < samples.length ? samples[offset + i] : 0;
      re[i] = s * hann[i];
      im[i] = 0;
    }
    fftInPlace(re, im, false);

    for (let k = 0; k < halfBins; k++) {
      const pow = re[k] * re[k] + im[k] * im[k];
      const gamma = Math.min(pow / noisePow[k], 1e6);
      const xi = alpha * (prevGain[k] * prevGain[k] * prevGamma[k]) + (1 - alpha) * Math.max(gamma - 1, 0);
      rawGain[k] = Math.max(minGain, xi / (1 + xi));
      prevGamma[k] = gamma;
    }

    for (let k = 0; k < halfBins; k++) {
      const left = rawGain[Math.max(0, k - 1)];
      const center = rawGain[k];
      const right = rawGain[Math.min(halfBins - 1, k + 1)];
      const g = Math.max(minGain, 0.2 * left + 0.6 * center + 0.2 * right);
      smoothGain[k] = g;
      prevGain[k] = g;
    }

    for (let k = 0; k < halfBins; k++) {
      const g = smoothGain[k];
      re[k] *= g;
      im[k] *= g;
      if (k > 0 && k < N / 2) {
        re[N - k] *= g;
        im[N - k] *= g;
      }
    }

    fftInPlace(re, im, true);
    for (let i = 0; i < N; i++) {
      const idx = offset + i;
      if (idx < samples.length) {
        const w = hann[i];
        out[idx] += re[i] * w;
        winNorm[idx] += w * w;
      }
    }
  }

  for (let i = 0; i < samples.length; i++) {
    if (winNorm[i] > 1e-6) {
      out[i] /= winNorm[i];
    }
  }

  return { samples: out, noiseFloorDb: Number(noiseFloorDb.toFixed(2)) };
}

function softNoiseGateAndCompress(samples, sr) {
  const out = new Float32Array(samples.length);
  const attack = Math.exp(-1 / (sr * 0.008));
  const release = Math.exp(-1 / (sr * 0.14));
  const thresh = Math.pow(10, -18 / 20);
  const ratio = 3;
  const makeup = Math.pow(10, 2 / 20);
  let env = 0;

  for (let i = 0; i < samples.length; i++) {
    const abs = Math.abs(samples[i]);
    env = abs > env ? attack * env + (1 - attack) * abs : release * env + (1 - release) * abs;

    let gain = 1;
    if (env > thresh) {
      const overDb = 20 * Math.log10(env / thresh);
      const reducedDb = overDb * (1 - 1 / ratio);
      gain = Math.pow(10, -reducedDb / 20);
    }
    out[i] = Math.tanh(samples[i] * gain * makeup);
  }
  return out;
}

function trimDeadSilences(samples, sr, minSilenceSec = 0.36, keepPadSec = 0.14, leadingPadSec = 0.06, trailingPadSec = 0.5) {
  const winSec = 0.02;
  const win = Math.round(sr * winSec);
  const numWins = Math.ceil(samples.length / win);
  const frameDbs = new Float32Array(numWins);
  const activeDbs = [];

  for (let w = 0; w < numWins; w++) {
    const start = w * win;
    const end = Math.min(samples.length, start + win);
    let sumSq = 0;
    for (let i = start; i < end; i++) {
      sumSq += samples[i] * samples[i];
    }
    const rms = Math.sqrt(sumSq / Math.max(1, end - start));
    const db = 20 * Math.log10(Math.max(rms, 1e-7));
    frameDbs[w] = db;
    if (db > -34) {
      activeDbs.push(db);
    }
  }

  let speechMedianDb = -20;
  let adaptiveThreshDb = -36;
  if (activeDbs.length > 0) {
    activeDbs.sort((a, b) => a - b);
    speechMedianDb = activeDbs[Math.floor(activeDbs.length / 2)];
    adaptiveThreshDb = Math.max(-40, Math.min(-31, speechMedianDb - 24));
  }

  const isSilent = new Uint8Array(numWins);
  for (let w = 0; w < numWins; w++) {
    isSilent[w] = frameDbs[w] < adaptiveThreshDb ? 1 : 0;
  }

  const keepWin = new Uint8Array(numWins);
  keepWin.fill(1);
  const minSilentWins = Math.round(minSilenceSec / winSec);
  const beforePadWins = Math.max(1, Math.floor(keepPadSec / 2 / winSec));
  const afterPadWins = Math.max(1, Math.ceil(keepPadSec / 2 / winSec));
  const leadKeepWins = Math.max(1, Math.round(leadingPadSec / winSec));
  const trailKeepWins = Math.max(1, Math.round(trailingPadSec / winSec));

  let trailingZeroPadSamples = 0;
  let run = 0;
  for (let w = 0; w <= numWins; w++) {
    if (w < numWins && isSilent[w]) {
      run++;
    } else {
      const silentStart = w - run;
      if (run > 0) {
        if (silentStart === 0) {
          const cutEnd = Math.max(0, w - leadKeepWins);
          for (let k = 0; k < cutEnd; k++) keepWin[k] = 0;
        } else if (w === numWins) {
          const keepCount = Math.min(run, trailKeepWins);
          for (let k = silentStart + keepCount; k < numWins; k++) keepWin[k] = 0;
          if (run < trailKeepWins) {
            trailingZeroPadSamples = Math.max(0, Math.round(trailingPadSec * sr) - (samples.length - silentStart * win));
          }
        } else if (run >= minSilentWins) {
          const cutStart = silentStart + beforePadWins;
          const cutEnd = w - afterPadWins;
          for (let k = cutStart; k < cutEnd; k++) keepWin[k] = 0;
        }
      }
      run = 0;
    }
  }

  // Build contiguous kept spans
  const spans = [];
  let spanStart = -1;
  for (let w = 0; w <= numWins; w++) {
    if (w < numWins && keepWin[w]) {
      if (spanStart === -1) spanStart = w;
    } else if (spanStart !== -1) {
      const rawStartSample = spanStart * win;
      const rawEndSample = Math.min(samples.length, w * win);
      spans.push({ startWin: spanStart, endWin: w, rawStartSample, rawEndSample });
      spanStart = -1;
    }
  }

  // Merge spans safely with 12ms raised-cosine crossfades
  const fadeLen = Math.round(sr * 0.012);
  let outLen = 0;
  for (let s = 0; s < spans.length; s++) {
    const len = spans[s].rawEndSample - spans[s].rawStartSample;
    if (s === 0) {
      spans[s].outStartSample = 0;
      outLen += len;
    } else {
      const prevLen = spans[s - 1].rawEndSample - spans[s - 1].rawStartSample;
      const ov = Math.min(fadeLen, Math.floor(prevLen / 3), Math.floor(len / 3));
      spans[s].overlap = ov;
      spans[s].outStartSample = outLen - ov;
      outLen += len - ov;
    }
  }

  const out = new Float32Array(outLen + trailingZeroPadSamples);
  for (let s = 0; s < spans.length; s++) {
    const { rawStartSample, rawEndSample, outStartSample, overlap = 0 } = spans[s];
    const len = rawEndSample - rawStartSample;
    for (let i = 0; i < len; i++) {
      const sample = samples[rawStartSample + i];
      const outIdx = outStartSample + i;
      if (i < overlap && overlap > 0) {
        const fadeIn = 0.5 * (1 - Math.cos((Math.PI * i) / overlap));
        const fadeOut = 1 - fadeIn;
        out[outIdx] = out[outIdx] * fadeOut + sample * fadeIn;
      } else {
        out[outIdx] = sample;
      }
    }
  }

  // Build active speech segments map in output timeline (join brief consonant gaps < 0.22s)
  const rawBursts = [];
  let inSpeech = false;
  let burstStartWin = 0;
  let gapWins = 0;
  const maxConsonantGapWins = Math.round(0.22 / winSec);

  for (let w = 0; w < numWins; w++) {
    if (!isSilent[w]) {
      if (!inSpeech) {
        inSpeech = true;
        burstStartWin = w;
      }
      gapWins = 0;
    } else if (inSpeech) {
      gapWins++;
      if (gapWins > maxConsonantGapWins) {
        rawBursts.push({ startWin: burstStartWin, endWin: w - gapWins + 1 });
        inSpeech = false;
        gapWins = 0;
      }
    }
  }
  if (inSpeech) {
    rawBursts.push({ startWin: burstStartWin, endWin: numWins - gapWins });
  }

  const mapRawSampleToOutSample = (rawSample) => {
    for (const sp of spans) {
      if (rawSample >= sp.rawStartSample && rawSample <= sp.rawEndSample) {
        return sp.outStartSample + (rawSample - sp.rawStartSample);
      }
    }
    return 0;
  };

  const segments = rawBursts.map((b, idx) => {
    const rawStartSec = (b.startWin * win) / sr;
    const rawEndSec = Math.min(samples.length, b.endWin * win) / sr;
    const outStartSec = mapRawSampleToOutSample(b.startWin * win) / sr;
    const outEndSec = mapRawSampleToOutSample(Math.min(samples.length, b.endWin * win)) / sr;
    return {
      index: idx + 1,
      rawStartSec: Number(rawStartSec.toFixed(3)),
      rawEndSec: Number(rawEndSec.toFixed(3)),
      outStartSec: Number(outStartSec.toFixed(3)),
      outEndSec: Number(outEndSec.toFixed(3)),
      durationSec: Number((outEndSec - outStartSec).toFixed(3)),
    };
  });

  return {
    samples: out,
    segments,
    rawDurationSec: Number((samples.length / sr).toFixed(3)),
    outDurationSec: Number((out.length / sr).toFixed(3)),
    speechMedianDb: Number(speechMedianDb.toFixed(2)),
    adaptiveThreshDb: Number(adaptiveThreshDb.toFixed(2)),
  };
}

function parseArgs(argv) {
  const positional = [];
  let keepSilences = false;
  for (const arg of argv.slice(2)) {
    if (arg === "--keep-silences") {
      keepSilences = true;
    } else {
      positional.push(arg);
    }
  }
  return { inputPath: positional[0], outputSlug: positional[1], keepSilences };
}

function main() {
  const { inputPath, outputSlug, keepSilences } = parseArgs(process.argv);
  if (!inputPath) {
    console.error("Usage: node scripts/process-audio.mjs <inputPath> [outputSlug] [--keep-silences]");
    process.exit(1);
  }
  if (!fs.existsSync(inputPath)) {
    console.error(`Input audio not found: ${inputPath}`);
    process.exit(1);
  }

  const ffmpegBin = resolveFfmpegBinary();
  const slug =
    outputSlug ||
    path.basename(inputPath, path.extname(inputPath)).replace(/[^a-zA-Z0-9_-]/g, "_");
  const rawWav = path.resolve("tmp", `${slug}_raw.wav`);
  const dspWav = path.resolve("tmp", `${slug}_dsp.wav`);
  const segmentsJson = path.resolve("tmp", `${slug}_segments.json`);
  const outMp3 = path.resolve("public/audio", `${slug}.mp3`);
  const outWav16k = path.resolve("tmp", `${slug}_16k.wav`);

  fs.mkdirSync(path.dirname(outMp3), { recursive: true });
  fs.mkdirSync(path.dirname(rawWav), { recursive: true });

  // 1. Decode to 44.1kHz mono 16-bit PCM
  execFileSync(
    ffmpegBin,
    ["-y", "-i", inputPath, "-ar", "44100", "-ac", "1", "-c:a", "pcm_s16le", rawWav],
    { stdio: "pipe" }
  );

  // 2. Studio Vocal DSP: Highpass -> 50/100Hz Hum Notch -> STFT Spectral Denoise -> Broadcast EQ -> Compressor -> Trim Silences
  let { samples, sampleRate } = readWavFloat32(rawWav);
  const rawDurationSec = Number((samples.length / sampleRate).toFixed(3));

  samples = highPass(samples, sampleRate, 85);
  samples = notchFilter(samples, sampleRate, 50, 8);
  samples = notchFilter(samples, sampleRate, 100, 8);
  const denoiseResult = spectralDenoise(samples);
  samples = denoiseResult.samples;
  samples = peakingEq(samples, sampleRate, 220, 1.2, -2.5);
  samples = peakingEq(samples, sampleRate, 3200, 1.4, 2.8);
  samples = highShelf(samples, sampleRate, 9500, 1.8);
  samples = softNoiseGateAndCompress(samples, sampleRate);

  let trimResult;
  if (!keepSilences) {
    trimResult = trimDeadSilences(samples, sampleRate);
    samples = trimResult.samples;
  } else {
    trimResult = {
      samples,
      segments: [],
      rawDurationSec,
      outDurationSec: Number((samples.length / sampleRate).toFixed(3)),
      speechMedianDb: null,
      adaptiveThreshDb: null,
    };
  }

  writeWav16(dspWav, samples, sampleRate);

  const trimmedSec = Number((rawDurationSec - trimResult.outDurationSec).toFixed(3));
  fs.writeFileSync(
    segmentsJson,
    JSON.stringify(
      {
        rawDurationSec,
        outDurationSec: trimResult.outDurationSec,
        trimmedSec,
        noiseFloorDb: denoiseResult.noiseFloorDb,
        speechMedianDb: trimResult.speechMedianDb,
        adaptiveThreshDb: trimResult.adaptiveThreshDb,
        segments: trimResult.segments,
      },
      null,
      2
    ),
    "utf8"
  );

  // 3. Loudness normalize (-14 LUFS) to MP3 & 16kHz WAV for Whisper
  execFileSync(
    ffmpegBin,
    ["-y", "-i", dspWav, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-c:a", "libmp3lame", "-b:a", "192k", outMp3],
    { stdio: "pipe" }
  );

  execFileSync(
    ffmpegBin,
    ["-y", "-i", outMp3, "-ar", "16000", "-ac", "1", "-c:a", "pcm_s16le", outWav16k],
    { stdio: "pipe" }
  );

  fs.unlinkSync(rawWav);
  fs.unlinkSync(dspWav);

  console.log(
    `Done (${keepSilences ? "kept silences" : "trimmed dead silences"}, -14 LUFS):\n` +
      `  Duration: ${rawDurationSec}s -> ${trimResult.outDurationSec}s (trimmed ${trimmedSec}s)\n` +
      `  Noise floor: ${denoiseResult.noiseFloorDb} dB | Speech median: ${trimResult.speechMedianDb} dB | Silence thresh: ${trimResult.adaptiveThreshDb} dB\n` +
      `  Speech bursts: ${trimResult.segments.length}\n` +
      `  Master MP3: ${outMp3}\n` +
      `  Whisper WAV: ${outWav16k}\n` +
      `  Segments JSON: ${segmentsJson}`
  );
}

main();
