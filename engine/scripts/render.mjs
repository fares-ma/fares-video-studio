// One command from timeline to a ready-to-post folder.
//
//   npm run render -- <slug>            full render + cover + captions
//   npm run render -- <slug> --cover    cover only
//   npm run render -- <slug> --frames 30,300,900   QA stills -> out/<slug>-f<frame>.png
//
// Run from engine/. Writes 1-episodes/<slug>/publish/:
//   <slug>.mp4              video, loudness-normalized to -14 LUFS (scripts/finalize-audio.mjs)
//   cover.png               "<slug>-cover" composition
//   caption-tiktok.txt / caption-instagram.txt / pinned-comment.txt   from 1-episodes/<slug>/post.md
// Scratch (raw render, bundle) goes to engine/out/ and can be deleted any time.
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const slug = args.find((a) => !a.startsWith("--"));
if (!slug) {
  console.error("Usage: npm run render -- <slug> [--cover] [--frames 30,300]");
  process.exit(1);
}
const ep = path.resolve("..", "1-episodes", slug);
if (!fs.existsSync(ep)) {
  console.error(`No episode folder: ${ep}`);
  process.exit(1);
}
const publish = path.join(ep, "publish");
fs.mkdirSync(publish, { recursive: true });
fs.mkdirSync("out", { recursive: true });

const npx = "npx";
const quote = (x) => (/[\s"]/.test(x) ? `"${x.replace(/"/g, '\\"')}"` : x);
const run = (cmd, a) => execSync([cmd, ...a].map(quote).join(" "), { stdio: "inherit" });

console.log("• bundling");
const bundle = path.resolve("out", "bundle");
fs.rmSync(bundle, { recursive: true, force: true });
run(npx, ["remotion", "bundle", "src/index.ts", `--out-dir=${bundle}`, "--log=error"]);

const framesIdx = args.indexOf("--frames");
if (framesIdx >= 0) {
  for (const f of args[framesIdx + 1].split(",")) {
    run(npx, ["remotion", "still", bundle, slug, path.join("out", `${slug}-f${f}.png`), `--frame=${f}`, "--scale=0.5", "--log=error"]);
  }
  console.log(`✓ stills in out/`);
  process.exit(0);
}

console.log("• cover");
run(npx, ["remotion", "still", bundle, `${slug}-cover`, path.join(publish, "cover.png"), "--log=error"]);

if (!args.includes("--cover")) {
  console.log("• video (this takes a few minutes)");
  const raw = path.join("out", `${slug}-raw.mp4`);
  run(npx, ["remotion", "render", bundle, slug, raw, "--concurrency=4", "--crf=25", "--x264-preset=slow", "--pixel-format=yuv420p", "--log=error"]);
  run("node", ["scripts/finalize-audio.mjs", raw, path.join(publish, `${slug}.mp4`)]);
}

// captions from post.md sections
const post = path.join(ep, "post.md");
if (fs.existsSync(post)) {
  const md = fs.readFileSync(post, "utf8");
  const section = (title) => {
    const i = md.indexOf(`## ${title}`);
    if (i < 0) return null;
    const rest = md.slice(i + title.length + 3);
    const end = rest.search(/\n## /);
    return (end < 0 ? rest : rest.slice(0, end)).trim();
  };
  const out = {
    "caption-tiktok.txt": section("الكابشن: TikTok"),
    "caption-instagram.txt": section("الكابشن: Instagram Reels"),
    "pinned-comment.txt": section("الكومنت المثبّت"),
  };
  for (const [file, text] of Object.entries(out)) {
    if (text) fs.writeFileSync(path.join(publish, file), "﻿" + text + "\n", "utf8");
  }
}
console.log(`✓ ready: ${path.relative(process.cwd(), publish)}`);
