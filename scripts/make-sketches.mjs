// Makes the pencil-sketch version of each project image, used for the
// "sketch to final" render on the project cards. Run after changing a
// project image:  node scripts/make-sketches.mjs
import { createRequire } from 'node:module';
import { readdir, mkdir } from 'node:fs/promises';
import path from 'node:path';

const require = createRequire(import.meta.url);
const sharp = require('sharp');

const dir = path.resolve('src/assets/projects');
const out = path.join(dir, 'sketch');
await mkdir(out, { recursive: true });

for (const file of await readdir(dir)) {
  if (!file.endsWith('.png')) continue;
  const src = path.join(dir, file);
  const { width } = await sharp(src).metadata();
  const w = Math.min(width ?? 1200, 1200);
  // Sobel edges, scaled by the image's own edge strength, drawn as graphite on paper.
  const { data, info } = await sharp(src)
    .resize({ width: w })
    .greyscale()
    .blur(0.8)
    .raw()
    .toBuffer({ resolveWithObject: true });
  const W = info.width;
  const H = info.height;
  const mag = new Float32Array(W * H);
  const at = (x, y) => data[Math.min(H - 1, Math.max(0, y)) * W + Math.min(W - 1, Math.max(0, x))];
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const gx = -at(x - 1, y - 1) - 2 * at(x - 1, y) - at(x - 1, y + 1) + at(x + 1, y - 1) + 2 * at(x + 1, y) + at(x + 1, y + 1);
      const gy = -at(x - 1, y - 1) - 2 * at(x, y - 1) - at(x + 1, y - 1) + at(x - 1, y + 1) + 2 * at(x, y + 1) + at(x + 1, y + 1);
      mag[y * W + x] = Math.hypot(gx, gy);
    }
  }
  const sorted = Float32Array.from(mag).sort();
  const hi = sorted[Math.floor(sorted.length * 0.985)] || 1;
  const outBuf = Buffer.alloc(W * H);
  for (let i = 0; i < mag.length; i++) {
    const t = Math.min(1, mag[i] / hi);
    // A light hatch of the tones underneath, so big flat areas are not blank.
    const tone = (255 - data[i]) / 255;
    const x = i % W;
    const y = (i / W) | 0;
    const hatch = (x + y) % 6 === 0 ? tone * 0.35 : 0;
    const ink = Math.min(1, Math.pow(t, 0.7) + hatch);
    outBuf[i] = Math.round(250 - ink * 190);
  }
  await sharp(outBuf, { raw: { width: W, height: H, channels: 1 } })
    .png({ compressionLevel: 9, palette: true, colours: 16 })
    .toFile(path.join(out, file));
  console.log('sketched', file);
}
