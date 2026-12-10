import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const SRC_DIR = path.resolve("AI_Reels_Brand_Kit_Complete/poses");
const OUT_DIR = path.resolve("assets/poses-edited");

function mapLumToAmberGold(lum) {
  const t = Math.max(0, Math.min(1, (lum - 52) / 115));
  if (t < 0.55) {
    const u = t / 0.55;
    return [
      Math.round(182 + (242 - 182) * u),
      Math.round(112 + (169 - 112) * u),
      Math.round(22 + (59 - 22) * u),
    ];
  }
  const u = (t - 0.55) / 0.45;
  return [
    Math.round(242 + (255 - 242) * u),
    Math.round(169 + (214 - 169) * u),
    Math.round(59 + (132 - 59) * u),
  ];
}

// Each seedBox is a tight region INSIDE the prop fill (away from beard/glasses);
// flood-fill expands within floodBounds and stops cleanly at dark outlines (< minLum).
const JOBS = [
  {
    file: "16_heart_eyes_love.png",
    regions: [
      {
        seedBox: { rx0: 0.36, ry0: 0.41, rx1: 0.40, ry1: 0.46 },
        floodBounds: { rx0: 0.31, ry0: 0.37, rx1: 0.45, ry1: 0.50 },
        minLum: 65,
        maxLum: 195,
      },
      {
        seedBox: { rx0: 0.60, ry0: 0.41, rx1: 0.64, ry1: 0.46 },
        floodBounds: { rx0: 0.55, ry0: 0.37, rx1: 0.69, ry1: 0.50 },
        minLum: 65,
        maxLum: 195,
      },
    ],
  },
  {
    file: "40_finger_heart_cta.png",
    regions: [
      {
        seedBox: { rx0: 0.82, ry0: 0.48, rx1: 0.90, ry1: 0.56 },
        floodBounds: { rx0: 0.76, ry0: 0.43, rx1: 0.96, ry1: 0.62 },
        minLum: 52,
        maxLum: 205,
      },
    ],
  },
  {
    file: "31_holding_coffee.png",
    regions: [
      {
        seedBox: { rx0: 0.57, ry0: 0.75, rx1: 0.72, ry1: 0.88 },
        floodBounds: { rx0: 0.51, ry0: 0.68, rx1: 0.84, ry1: 0.94 },
        minLum: 56,
        maxLum: 185,
      },
    ],
  },
  {
    file: "05_wink_stylus.png",
    regions: [
      // Top barrel above fingers + middle barrel + tip below thumb
      {
        seedBox: { rx0: 0.08, ry0: 0.58, rx1: 0.16, ry1: 0.66 },
        floodBounds: { rx0: 0.06, ry0: 0.55, rx1: 0.39, ry1: 0.87 },
        minLum: 54,
        maxLum: 168,
      },
      {
        seedBox: { rx0: 0.25, ry0: 0.72, rx1: 0.35, ry1: 0.84 },
        floodBounds: { rx0: 0.22, ry0: 0.68, rx1: 0.39, ry1: 0.87 },
        minLum: 54,
        maxLum: 168,
      },
    ],
  },
  {
    file: "15_writing_notes.png",
    regions: [
      // Pen top segment (left of chin beard) + lower pen tip segment
      {
        seedBox: { rx0: 0.27, ry0: 0.63, rx1: 0.35, ry1: 0.69 },
        floodBounds: { rx0: 0.24, ry0: 0.61, rx1: 0.41, ry1: 0.73 },
        minLum: 54,
        maxLum: 168,
      },
      {
        seedBox: { rx0: 0.49, ry0: 0.78, rx1: 0.56, ry1: 0.85 },
        floodBounds: { rx0: 0.43, ry0: 0.74, rx1: 0.59, ry1: 0.87 },
        minLum: 54,
        maxLum: 168,
      },
    ],
  },
  {
    file: "12_holding_phone.png",
    regions: [
      // Main backplate + bottom-left corner under fingers
      {
        seedBox: { rx0: 0.78, ry0: 0.66, rx1: 0.90, ry1: 0.76 },
        floodBounds: { rx0: 0.61, ry0: 0.60, rx1: 0.96, ry1: 0.97 },
        minLum: 52,
        maxLum: 175,
      },
      {
        seedBox: { rx0: 0.62, ry0: 0.88, rx1: 0.69, ry1: 0.94 },
        floodBounds: { rx0: 0.60, ry0: 0.84, rx1: 0.74, ry1: 0.97 },
        minLum: 52,
        maxLum: 175,
      },
    ],
  },
];

async function tintPose(job) {
  const srcPath = path.join(SRC_DIR, job.file);
  const dstPath = path.join(OUT_DIR, job.file);
  const { data, info } = await sharp(srcPath)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const w = info.width;
  const h = info.height;
  const ch = info.channels;
  const mask = new Uint8Array(w * h);

  for (const reg of job.regions) {
    const sx0 = Math.max(0, Math.floor(reg.seedBox.rx0 * w));
    const sy0 = Math.max(0, Math.floor(reg.seedBox.ry0 * h));
    const sx1 = Math.min(w - 1, Math.ceil(reg.seedBox.rx1 * w));
    const sy1 = Math.min(h - 1, Math.ceil(reg.seedBox.ry1 * h));

    const fx0 = Math.max(0, Math.floor(reg.floodBounds.rx0 * w));
    const fy0 = Math.max(0, Math.floor(reg.floodBounds.ry0 * h));
    const fx1 = Math.min(w - 1, Math.ceil(reg.floodBounds.rx1 * w));
    const fy1 = Math.min(h - 1, Math.ceil(reg.floodBounds.ry1 * h));

    const visited = new Uint8Array(w * h);
    const queue = new Int32Array(w * h);
    let head = 0;
    let tail = 0;

    for (let y = sy0; y <= sy1; y++) {
      for (let x = sx0; x <= sx1; x++) {
        const p = y * w + x;
        if (visited[p]) continue;
        const off = p * ch;
        if (data[off + 3] < 180) continue;
        const r = data[off], g = data[off + 1], b = data[off + 2];
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        const sat = Math.max(r, g, b) - Math.min(r, g, b);
        if (sat <= 26 && lum >= reg.minLum && lum <= reg.maxLum) {
          visited[p] = 1;
          mask[p] = 1;
          queue[tail++] = p;
        }
      }
    }

    while (head < tail) {
      const p = queue[head++];
      const x = p % w;
      const y = (p - x) / w;
      const neighbors = [
        [x - 1, y],
        [x + 1, y],
        [x, y - 1],
        [x, y + 1],
      ];
      for (const [nx, ny] of neighbors) {
        if (nx < fx0 || nx > fx1 || ny < fy0 || ny > fy1) continue;
        const np = ny * w + nx;
        if (visited[np]) continue;
        const off = np * ch;
        if (data[off + 3] < 140) continue;
        const lum = 0.299 * data[off] + 0.587 * data[off + 1] + 0.114 * data[off + 2];
        if (lum >= reg.minLum - 4 && lum <= reg.maxLum + 8) {
          visited[np] = 1;
          mask[np] = 1;
          queue[tail++] = np;
        }
      }
    }
  }

  let tintedCount = 0;
  for (let p = 0; p < w * h; p++) {
    if (!mask[p]) continue;
    const off = p * ch;
    const lum = 0.299 * data[off] + 0.587 * data[off + 1] + 0.114 * data[off + 2];
    const [gr, gg, gb] = mapLumToAmberGold(lum);
    data[off] = gr;
    data[off + 1] = gg;
    data[off + 2] = gb;
    tintedCount++;
  }

  fs.mkdirSync(OUT_DIR, { recursive: true });
  await sharp(data, { raw: { width: w, height: h, channels: ch } })
    .png({ compressionLevel: 9 })
    .toFile(dstPath);

  console.log(`Tinted ${job.file}: ${tintedCount} pixels -> ${dstPath}`);
}

async function main() {
  for (const job of JOBS) {
    await tintPose(job);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
