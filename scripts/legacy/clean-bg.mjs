import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const OUT_DIR = path.resolve("assets/poses-edited");

const JOBS = [
  {
    src: "C:\\Users\\Fares\\.gemini\\antigravity\\brain\\8ce7376c-2437-42a3-aa64-334eb603f0da\\raw_26_v3_1796824474941.jpg",
    dst: path.join(OUT_DIR, "26_count_three.png"),
    sealWrist: false,
  },
  {
    src: "C:\\Users\\Fares\\.gemini\\antigravity\\brain\\8ce7376c-2437-42a3-aa64-334eb603f0da\\raw_39_v3_1796824720483.jpg",
    dst: path.join(OUT_DIR, "39_snap_fingers_smirk.png"),
    sealWrist: true,
  },
];

function isBgWhite(r, g, b) {
  const maxC = Math.max(r, g, b);
  const minC = Math.min(r, g, b);
  return minC >= 246 && maxC - minC <= 18;
}

async function cleanImage(job) {
  const { data, info } = await sharp(job.src)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const w = info.width;
  const h = info.height;
  const ch = info.channels;
  const visited = new Uint8Array(w * h);
  const bgMask = new Uint8Array(w * h);
  const queue = new Int32Array(w * h);
  let head = 0;
  let tail = 0;

  // Seal open bottom wrist edge on raw_39 so border flood-fill cannot leak into white palm
  if (job.sealWrist) {
    const markBarrier = (x, y) => {
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const bx = Math.max(0, Math.min(w - 1, Math.round(x + dx)));
          const by = Math.max(0, Math.min(h - 1, Math.round(y + dy)));
          visited[by * w + bx] = 1;
        }
      }
    };
    for (let t = 0; t <= 60; t++) {
      const u = t / 60;
      markBarrier((0.648 + 0.052 * u) * w, (0.89 + 0.042 * u) * h);
      markBarrier((0.700 + 0.095 * u) * w, 0.932 * h);
    }
  }

  const tryPush = (x, y) => {
    if (x < 0 || x >= w || y < 0 || y >= h) return;
    const p = y * w + x;
    if (visited[p]) return;
    const off = p * ch;
    if (isBgWhite(data[off], data[off + 1], data[off + 2])) {
      visited[p] = 1;
      bgMask[p] = 1;
      queue[tail++] = p;
    }
  };

  for (let x = 0; x < w; x++) {
    tryPush(x, 0);
    tryPush(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    tryPush(0, y);
    tryPush(w - 1, y);
  }

  while (head < tail) {
    const p = queue[head++];
    const x = p % w;
    const y = (p - x) / w;
    tryPush(x - 1, y);
    tryPush(x + 1, y);
    tryPush(x, y - 1);
    tryPush(x, y + 1);
  }

  for (let p = 0; p < w * h; p++) {
    if (bgMask[p]) {
      data[p * ch + 3] = 0;
    }
  }

  // Soft anti-aliased fringe cleanup on 2px border around transparent background
  for (let pass = 0; pass < 2; pass++) {
    const updates = [];
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const p = y * w + x;
        const off = p * ch;
        if (data[off + 3] === 0) continue;
        const touchesBg =
          data[(p - 1) * ch + 3] === 0 ||
          data[(p + 1) * ch + 3] === 0 ||
          data[(p - w) * ch + 3] === 0 ||
          data[(p + w) * ch + 3] === 0;
        if (!touchesBg) continue;
        const lum = 0.299 * data[off] + 0.587 * data[off + 1] + 0.114 * data[off + 2];
        if (lum > 185) {
          const newAlpha = Math.max(0, Math.min(255, Math.round(((242 - lum) / 57) * 255)));
          updates.push([off, newAlpha]);
        }
      }
    }
    for (const [off, a] of updates) {
      data[off + 3] = a;
      if (a > 0) {
        data[off] = Math.min(data[off], 35);
        data[off + 1] = Math.min(data[off + 1], 35);
        data[off + 2] = Math.min(data[off + 2], 40);
      }
    }
  }

  fs.mkdirSync(OUT_DIR, { recursive: true });
  await sharp(data, { raw: { width: w, height: h, channels: ch } })
    .trim({ threshold: 1 })
    .png({ compressionLevel: 9 })
    .toFile(job.dst);

  const meta = await sharp(job.dst).metadata();
  console.log(`Cleaned ${path.basename(job.dst)}: ${meta.width}x${meta.height}`);
}

async function main() {
  for (const job of JOBS) {
    await cleanImage(job);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
