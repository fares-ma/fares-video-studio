import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const OUT_PATH = path.resolve("../3-assets/images/textures/paper.png");
const WIDTH = 1080;
const HEIGHT = 1920;

// Deterministic PRNG (Mulberry32) so texture is reproducible
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

async function main() {
  fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
  const rand = mulberry32(20261209);
  const buf = Buffer.alloc(WIDTH * HEIGHT * 3);

  // Mid-grey centered (128) warm cardstock grain + subtle horizontal/vertical paper fibers
  const rowBias = new Float32Array(HEIGHT);
  for (let y = 0; y < HEIGHT; y++) {
    rowBias[y] = (rand() - 0.5) * 14;
  }

  for (let y = 0; y < HEIGHT; y++) {
    const rb = rowBias[y];
    for (let x = 0; x < WIDTH; x++) {
      const idx = (y * WIDTH + x) * 3;
      const fine = (rand() - 0.5) * 44;
      const speck = rand() > 0.992 ? (rand() > 0.5 ? 28 : -28) : 0;
      const base = 128 + rb + fine + speck;
      // Slight warm tint for editorial cardstock feel
      buf[idx] = Math.max(0, Math.min(255, Math.round(base + 4)));
      buf[idx + 1] = Math.max(0, Math.min(255, Math.round(base)));
      buf[idx + 2] = Math.max(0, Math.min(255, Math.round(base - 4)));
    }
  }

  await sharp(buf, { raw: { width: WIDTH, height: HEIGHT, channels: 3 } })
    .blur(0.55)
    .png({ compressionLevel: 9 })
    .toFile(OUT_PATH);

  const stat = fs.statSync(OUT_PATH);
  console.log(`Generated ${OUT_PATH} (${WIDTH}x${HEIGHT}, ${Math.round(stat.size / 1024)} KB)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
