// Render the catalog of everything the engine can do:
//   4-docs/library/library.mp4        every item animated, with name + timeline code (and its sounds)
//   4-docs/library/library-sheet.png  one-image index (each item frozen mid-move)
// Usage (from engine/): npm run library            (add --sheet for the image only)
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const outDir = path.resolve("..", "4-docs", "library");
fs.mkdirSync(outDir, { recursive: true });
fs.mkdirSync("out", { recursive: true });
const run = (cmd) => execSync(cmd, { stdio: "inherit" });
const bundle = path.resolve("out", "bundle");
fs.rmSync(bundle, { recursive: true, force: true });
run(`npx remotion bundle src/index.ts --out-dir="${bundle}" --log=error`);
run(`npx remotion still "${bundle}" library-sheet "${path.join(outDir, "library-sheet.png")}" --log=error`);
if (!process.argv.includes("--sheet")) {
  const raw = path.join("out", "library-raw.mp4");
  run(`npx remotion render "${bundle}" library "${raw}" --concurrency=4 --log=error`);
  // SFX only (no voice): keep them about as loud as they sit under a voice, not -14
  run(`node scripts/finalize-audio.mjs "${raw}" "${path.join(outDir, "library.mp4")}" --lufs -24`);
}
console.log(`✓ ${path.relative(process.cwd(), outDir)}`);
