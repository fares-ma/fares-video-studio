import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const KIT_DIR = path.resolve("AI_Reels_Brand_Kit_Complete");
const EDITED_DIR = path.resolve("assets/poses-edited");
const OUT_DIR = path.resolve("public/poses");
const TS_MANIFEST = path.resolve("src/data/posesManifest.ts");
const SCRATCH_DIR = path.resolve(
  "C:\\Users\\Fares\\.gemini\\antigravity\\brain\\8ce7376c-2437-42a3-aa64-334eb603f0da\\scratch"
);

const CANVAS_SIZE = 800;
const TARGET_HEAD_WIDTH = 330;
const ANCHOR_X = 400;
const ANCHOR_TOP_Y = 145;

function findHairCrownBounds(data, w, h, ch) {
  const maxY = Math.floor(h * 0.36);
  const dark = new Uint8Array(w * maxY);

  for (let y = 0; y < maxY; y++) {
    for (let x = 0; x < w; x++) {
      const off = (y * w + x) * ch;
      if (data[off + 3] < 200) continue;
      const lum = 0.299 * data[off] + 0.587 * data[off + 1] + 0.114 * data[off + 2];
      if (lum < 72) {
        dark[y * w + x] = 1;
      }
    }
  }

  const visited = new Uint8Array(w * maxY);
  const queue = new Int32Array(w * maxY);
  let best = null;

  for (let y = 0; y < Math.floor(h * 0.22); y++) {
    for (let x = 0; x < w; x++) {
      const start = y * w + x;
      if (!dark[start] || visited[start]) continue;

      let head = 0;
      let tail = 0;
      visited[start] = 1;
      queue[tail++] = start;

      let minX = x, maxX = x, minY = y, maxYComp = y;
      let count = 0;

      while (head < tail) {
        const p = queue[head++];
        const px = p % w;
        const py = (p - px) / w;
        count++;
        if (px < minX) minX = px;
        if (px > maxX) maxX = px;
        if (py < minY) minY = py;
        if (py > maxYComp) maxYComp = py;

        const neighbors = [
          [px - 1, py],
          [px + 1, py],
          [px, py - 1],
          [px, py + 1],
        ];
        for (const [nx, ny] of neighbors) {
          if (nx < 0 || nx >= w || ny < 0 || ny >= maxY) continue;
          const np = ny * w + nx;
          if (dark[np] && !visited[np]) {
            visited[np] = 1;
            queue[tail++] = np;
          }
        }
      }

      if (!best || count > best.count) {
        best = { count, minX, maxX, minY, maxY: maxYComp };
      }
    }
  }

  if (!best) {
    throw new Error("Could not detect hair crown component.");
  }

  return {
    hairMinX: best.minX,
    hairMaxX: best.maxX,
    hairMinY: best.minY,
    hairWidth: best.maxX - best.minX + 1,
    headCenterX: (best.minX + best.maxX) / 2,
  };
}

async function main() {
  const manifest = JSON.parse(
    fs.readFileSync(path.join(KIT_DIR, "poses_manifest.json"), "utf8")
  );
  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.mkdirSync(path.dirname(TS_MANIFEST), { recursive: true });
  fs.mkdirSync(SCRATCH_DIR, { recursive: true });

  const stats = [];

  for (const pose of manifest.poses) {
    const editedPath = path.join(EDITED_DIR, `${pose.id}.png`);
    const origPath = path.join(KIT_DIR, pose.file);
    const srcPath = fs.existsSync(editedPath) ? editedPath : origPath;

    const { data, info } = await sharp(srcPath)
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });

    const { hairMinY, hairWidth, headCenterX } = findHairCrownBounds(
      data,
      info.width,
      info.height,
      info.channels
    );

    const scale = TARGET_HEAD_WIDTH / hairWidth;
    const scaledW = Math.round(info.width * scale);
    const scaledH = Math.round(info.height * scale);

    const resizedBuf = await sharp(srcPath)
      .ensureAlpha()
      .resize(scaledW, scaledH, { kernel: sharp.kernel.lanczos3 })
      .png()
      .toBuffer();

    const left = Math.round(ANCHOR_X - headCenterX * scale);
    const top = Math.round(ANCHOR_TOP_Y - hairMinY * scale);

    // Guard against exceeding 800x800 canvas if an extreme pose extends wide/tall
    const rightEdge = left + scaledW;
    const bottomEdge = top + scaledH;
    if (left < 0 || top < 0 || rightEdge > CANVAS_SIZE || bottomEdge > CANVAS_SIZE) {
      console.warn(
        `[WARN] ${pose.id} bounds [${left}, ${top}, ${rightEdge}, ${bottomEdge}] exceed ${CANVAS_SIZE}x${CANVAS_SIZE}, extracting visible crop.`
      );
    }

    const cropLeft = Math.max(0, -left);
    const cropTop = Math.max(0, -top);
    const extractW = Math.min(scaledW - cropLeft, CANVAS_SIZE - Math.max(0, left));
    const extractH = Math.min(scaledH - cropTop, CANVAS_SIZE - Math.max(0, top));

    const compositeBuf =
      cropLeft > 0 || cropTop > 0 || extractW < scaledW || extractH < scaledH
        ? await sharp(resizedBuf)
            .extract({ left: cropLeft, top: cropTop, width: extractW, height: extractH })
            .toBuffer()
        : resizedBuf;

    const outPath = path.join(OUT_DIR, `${pose.id}.png`);
    await sharp({
      create: {
        width: CANVAS_SIZE,
        height: CANVAS_SIZE,
        channels: 4,
        background: { r: 0, g: 0, b: 0, alpha: 0 },
      },
    })
      .composite([
        {
          input: compositeBuf,
          left: Math.max(0, left),
          top: Math.max(0, top),
        },
      ])
      .png({ compressionLevel: 9 })
      .toFile(outPath);

    stats.push({
      id: pose.id,
      category: pose.category,
      edited: fs.existsSync(editedPath),
      hairWidth,
      scale: Number(scale.toFixed(3)),
      bounds: [left, top, rightEdge, bottomEdge],
    });
  }

  console.log(`Normalized ${stats.length} poses into ${OUT_DIR}`);

  // Emit typed TS manifest
  const tsLines = [
    "// Auto-generated by scripts/normalize-poses.mjs — do not edit manually.",
    "",
    "export const POSES = [",
    ...stats.map(
      (s) =>
        `  { id: "${s.id}", file: "poses/${s.id}.png", category: "${s.category}" },`
    ),
    "] as const;",
    "",
    "export type PoseId = (typeof POSES)[number][\"id\"];",
    "export type PoseCategory = (typeof POSES)[number][\"category\"];",
    "",
    "export const POSE_IDS: readonly PoseId[] = POSES.map((p) => p.id);",
    "",
  ];
  fs.writeFileSync(TS_MANIFEST, tsLines.join("\n"), "utf8");
  console.log(`Generated ${TS_MANIFEST}`);

  // Visual verification contact sheet 1: the 8 edited/fixed poses on #3B0A16 burgundy
  const editedIds = [
    "05_wink_stylus",
    "12_holding_phone",
    "15_writing_notes",
    "16_heart_eyes_love",
    "26_count_three",
    "31_holding_coffee",
    "39_snap_fingers_smirk",
    "40_finger_heart_cta",
  ];
  const cell = 420;
  const cols = 4;
  const rows = 2;
  const composites = [];
  for (let i = 0; i < editedIds.length; i++) {
    const thumb = await sharp(path.join(OUT_DIR, `${editedIds[i]}.png`))
      .resize(cell, cell)
      .toBuffer();
    composites.push({
      input: thumb,
      left: (i % cols) * cell,
      top: Math.floor(i / cols) * cell,
    });
  }
  await sharp({
    create: {
      width: cols * cell,
      height: rows * cell,
      channels: 4,
      background: { r: 59, g: 10, b: 22, alpha: 1 },
    },
  })
    .composite(composites)
    .png()
    .toFile(path.join(SCRATCH_DIR, "edited_8_poses.png"));

  // Visual verification contact sheet 2: semi-transparent overlay alignment check
  const checkIds = [
    "01_welcome_smile",
    "07_point_side_ui",
    "18_blink_smile",
    "26_count_three",
    "31_holding_coffee",
    "39_snap_fingers_smirk",
  ];
  const overlays = [];
  for (const id of checkIds) {
    const { data, info } = await sharp(path.join(OUT_DIR, `${id}.png`))
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    for (let i = 3; i < data.length; i += 4) {
      data[i] = Math.round(data[i] * 0.35);
    }
    const semi = await sharp(data, {
      raw: { width: info.width, height: info.height, channels: 4 },
    })
      .png()
      .toBuffer();
    overlays.push({ input: semi, left: 0, top: 0 });
  }
  // Add thin crosshair SVG
  const crosshair = Buffer.from(
    `<svg width="${CANVAS_SIZE}" height="${CANVAS_SIZE}" xmlns="http://www.w3.org/2000/svg">
      <line x1="${ANCHOR_X}" y1="0" x2="${ANCHOR_X}" y2="${CANVAS_SIZE}" stroke="#F2A93B" stroke-width="2" stroke-dasharray="6 4"/>
      <line x1="0" y1="${ANCHOR_TOP_Y}" x2="${CANVAS_SIZE}" y2="${ANCHOR_TOP_Y}" stroke="#F2A93B" stroke-width="2" stroke-dasharray="6 4"/>
    </svg>`
  );
  overlays.push({ input: crosshair, left: 0, top: 0 });

  await sharp({
    create: {
      width: CANVAS_SIZE,
      height: CANVAS_SIZE,
      channels: 4,
      background: { r: 59, g: 10, b: 22, alpha: 1 },
    },
  })
    .composite(overlays)
    .png()
    .toFile(path.join(SCRATCH_DIR, "anchor_check.png"));

  console.log("Generated scratch verification sheets in", SCRATCH_DIR);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
