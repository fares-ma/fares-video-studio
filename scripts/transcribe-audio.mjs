import fs from "node:fs";
import path from "node:path";
import {
  downloadWhisperModel,
  installWhisperCpp,
  toCaptions,
  transcribe,
} from "@remotion/install-whisper-cpp";

function parseArgs(argv) {
  const args = argv.slice(2);
  let wavPath = null;
  let model = "medium";
  let language = "ar";
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--model" && args[i + 1]) {
      model = args[++i];
    } else if (args[i] === "--language" && args[i + 1]) {
      language = args[++i];
    } else if (!args[i].startsWith("--") && !wavPath) {
      wavPath = args[i];
    }
  }
  return { wavPath, model, language };
}

async function main() {
  const { wavPath, model, language } = parseArgs(process.argv);
  if (!wavPath) {
    console.error("Usage: node scripts/transcribe-audio.mjs <wavPath> [--model small|medium|large-v3-turbo] [--language ar]");
    process.exit(1);
  }
  const absWav = path.resolve(wavPath);
  if (!fs.existsSync(absWav)) {
    console.error(`WAV file not found: ${absWav}`);
    process.exit(1);
  }

  const whisperPath = path.resolve("whisper.cpp");
  const version = "1.5.5";

  if (!fs.existsSync(path.join(whisperPath, "main")) && !fs.existsSync(path.join(whisperPath, "main.exe"))) {
    console.log("Installing Whisper.cpp locally...");
    await installWhisperCpp({ to: whisperPath, version });
  }

  console.log(`Ensuring Whisper model '${model}' is available...`);
  await downloadWhisperModel({ model, folder: whisperPath });

  console.log(`Transcribing ${absWav} (language=${language})...`);
  const whisperCppOutput = await transcribe({
    inputPath: absWav,
    whisperPath,
    whisperCppVersion: version,
    model,
    language,
    splitOnWord: true,
    tokenLevelTimestamps: true,
  });

  const { captions } = toCaptions({ whisperCppOutput });
  const slug = path.basename(absWav, path.extname(absWav)).replace(/_16k$/, "");
  const captionsOut = path.resolve("tmp", `${slug}_captions.json`);
  const storyboardOut = path.resolve("tmp", `${slug}_storyboard.md`);

  fs.mkdirSync(path.dirname(captionsOut), { recursive: true });
  fs.writeFileSync(captionsOut, JSON.stringify(captions, null, 2), "utf8");

  // Group words into ~2.5s beat blocks for quick 30-second storyboard review
  const beats = [];
  let current = { startMs: 0, endMs: 0, words: [] };
  for (const cap of captions) {
    if (current.words.length === 0) {
      current.startMs = cap.startMs;
    }
    current.words.push(cap.text.trim());
    current.endMs = cap.endMs;
    if (current.words.length >= 6 || current.endMs - current.startMs >= 2600) {
      beats.push(current);
      current = { startMs: 0, endMs: 0, words: [] };
    }
  }
  if (current.words.length > 0) beats.push(current);

  const md = [
    `# Draft Storyboard — ${slug}`,
    "",
    `> Total words: ${captions.length} | Beats: ${beats.length}`,
    "",
    "| Beat | Time (s) | Spoken Words | Suggested Headline (2–4 words) | Pose / Card / Transition |",
    "| :--- | :--- | :--- | :--- | :--- |",
    ...beats.map((b, idx) => {
      const t0 = (b.startMs / 1000).toFixed(2);
      const t1 = (b.endMs / 1000).toFixed(2);
      const spoken = b.words.join(" ").replace(/\|/g, "\\|");
      return `| ${idx + 1} | ${t0}–${t1} | ${spoken} | _(edit headline)_ | _(pose + transition)_ |`;
    }),
    "",
  ].join("\n");

  fs.writeFileSync(storyboardOut, md, "utf8");
  console.log(`Done:\n  Captions JSON: ${captionsOut}\n  Draft Storyboard: ${storyboardOut}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
