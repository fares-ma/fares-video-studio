// Bring a rendered reel to the platform loudness target without touching the video.
//
// Remotion mixes voice + bed + SFX and the mix lands a few dB under the voice
// master (-14 LUFS). Platforms then play it quieter than the reels around it.
// Two-pass EBU R128 loudnorm (linear mode) -> -14 LUFS integrated, -1.5 dBTP.
//
// Usage: node scripts/finalize-audio.mjs <in.mp4> [out.mp4] [--lufs -14]
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import path from "node:path";

function ffmpegBin() {
  const base = path.resolve("node_modules/@remotion");
  for (const d of readdirSync(base)) {
    if (!d.startsWith("compositor-")) continue;
    for (const n of ["ffmpeg.exe", "ffmpeg"]) {
      const p = path.join(base, d, n);
      if (existsSync(p)) return p;
    }
  }
  return "ffmpeg";
}

const argv = process.argv.slice(2);
const li = argv.indexOf("--lufs");
const lufsTarget = li >= 0 ? Number(argv[li + 1]) : -14;
const [input, outArg] = argv.filter((a, i) => !a.startsWith("--") && (li < 0 || i !== li + 1));
if (!input) {
  console.error("Usage: node scripts/finalize-audio.mjs <in.mp4> [out.mp4]");
  process.exit(1);
}
const output = outArg ?? input.replace(/\.mp4$/i, "-final.mp4");
const TARGET = { I: lufsTarget, TP: -1.5, LRA: 11 };
const ff = ffmpegBin();

const measure = (file) => {
  const r = spawnSync(ff, ["-hide_banner", "-i", file, "-vn", "-af", `loudnorm=I=${TARGET.I}:TP=${TARGET.TP}:LRA=${TARGET.LRA}:print_format=json`, "-c:a", "pcm_s16le", "-f", "null", "-"], { encoding: "utf8" });
  const txt = r.stderr;
  return JSON.parse(txt.slice(txt.lastIndexOf("{"), txt.lastIndexOf("}") + 1));
};

const m = measure(input);
console.log(`in : ${m.input_i} LUFS, ${m.input_tp} dBTP, LRA ${m.input_lra}`);
const af = `loudnorm=I=${TARGET.I}:TP=${TARGET.TP}:LRA=${TARGET.LRA}:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true,aresample=48000`;
execFileSync(ff, ["-y", "-v", "error", "-i", input, "-c:v", "copy", "-af", af, "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", output]);
const o = measure(output);
console.log(`out: ${o.input_i} LUFS, ${o.input_tp} dBTP -> ${output}`);
