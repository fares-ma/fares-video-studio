// Render a handful of preview stills in one bundle (much faster than many `remotion still` calls)
// Usage: node scripts/preview-stills.mjs IntroReel 2 5.5 8.5 ...   (seconds)  -> out/previews/
import path from "node:path";
import fs from "node:fs";
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";

// same local browser choice as remotion.config.ts (the Node API doesn't read that file)
const browserExecutable = [
  "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
  "C:\Program Files\Microsoft\Edge\Application\msedge.exe",
  "C:\Program Files\Google\Chrome\Application\chrome.exe",
].find((p) => fs.existsSync(p)) ?? null;
const browserOpts = browserExecutable ? { browserExecutable, chromeMode: "chrome-for-testing" } : {};

const [id = "IntroReel", ...secs] = process.argv.slice(2);
const outDir = path.resolve("out/previews");
fs.mkdirSync(outDir, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const composition = await selectComposition({ serveUrl, id, ...browserOpts });
for (const s of secs) {
  const frame = Math.min(composition.durationInFrames - 1, Math.round(Number(s) * composition.fps));
  const output = path.join(outDir, `${id}_${String(frame).padStart(4, "0")}.jpg`);
  await renderStill({ serveUrl, composition, frame, output, imageFormat: "jpeg", jpegQuality: 85, scale: 0.5, ...browserOpts });
  console.log(output);
}
