/**
 * Builds the brand assets from the supplied source logo.
 *
 * The source is flat two-colour artwork (deep green + gold) on a solid white
 * background. This script removes ONLY that background and the surrounding
 * white margin. The artwork itself is never rescaled, stretched or cropped.
 *
 * Outputs (in public/brand):
 *   mi-logo.png        full lockup, original colours, transparent background
 *   mi-logo-light.png  full lockup, knocked out for dark emerald surfaces
 *
 * The full lockup is used everywhere so the emblem (including the aircraft's
 * wing tip) is always shown complete and in its original proportions.
 */
const sharp = require("sharp");
const fs = require("fs");
const path = require("path");

const SRC = "C:\\Users\\Nodesol\\Downloads\\hacking tosh 2\\MI International Travel Logo.png";
const OUT = path.join(process.cwd(), "public", "brand");

const GOLD = { r: 198, g: 161, b: 91 };

// Alpha ramp: distances below LOW are background noise, above HIGH are solid ink.
// HIGH is the darkest gold value so gold stays fully opaque.
const LOW = 46;
const HIGH = 205;

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

function inkDistance(r, g, b) {
  return 255 - Math.min(r, g, b);
}

function alphaFor(r, g, b) {
  return clamp01((inkDistance(r, g, b) - LOW) / (HIGH - LOW));
}

/** 3x3 median on the alpha plane — removes compression speckle, keeps edges. */
function medianAlpha(alpha, width, height) {
  const out = new Float32Array(alpha.length);
  const window = new Float32Array(9);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let n = 0;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const yy = y + dy, xx = x + dx;
          if (yy < 0 || yy >= height || xx < 0 || xx >= width) continue;
          window[n++] = alpha[yy * width + xx];
        }
      }
      const slice = Array.from(window.subarray(0, n)).sort((a, b) => a - b);
      out[y * width + x] = slice[slice.length >> 1];
    }
  }
  return out;
}

function contentBox(data, width, height, channels) {
  let minX = width, minY = height, maxX = -1, maxY = -1;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * channels;
      if (alphaFor(data[i], data[i + 1], data[i + 2]) > 0.08) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  return { minX, minY, maxX, maxY };
}

function buildRgba(src, width, height, channels, box, mode) {
  const w = box.maxX - box.minX + 1;
  const h = box.maxY - box.minY + 1;

  const alpha = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const si = ((y + box.minY) * width + (x + box.minX)) * channels;
      alpha[y * w + x] = alphaFor(src[si], src[si + 1], src[si + 2]);
    }
  }

  const smoothed = medianAlpha(alpha, w, h);
  // Discard faint compression halos so no grey speckle survives.
  for (let i = 0; i < smoothed.length; i++) {
    if (smoothed[i] < 0.22) smoothed[i] = 0;
    else if (smoothed[i] > 0.95) smoothed[i] = 1;
  }

  const out = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const si = ((y + box.minY) * width + (x + box.minX)) * channels;
      const r = src[si], g = src[si + 1], b = src[si + 2];
      const a = smoothed[y * w + x];
      const o = (y * w + x) * 4;
      if (a <= 0.01) continue; // transparent

      // Un-multiply the white background so edges keep their true hue.
      const safe = Math.max(a, 0.05);
      const cr = clamp01((r - (1 - a) * 255) / safe / 255) * 255;
      const cg = clamp01((g - (1 - a) * 255) / safe / 255) * 255;
      const cb = clamp01((b - (1 - a) * 255) / safe / 255) * 255;

      if (mode === "light") {
        const goldish = cr > 90 && cr - cb > 45 && cg - cb > 18;
        const col = goldish ? GOLD : { r: 255, g: 255, b: 255 };
        out[o] = col.r; out[o + 1] = col.g; out[o + 2] = col.b;
      } else {
        out[o] = Math.round(cr); out[o + 1] = Math.round(cg); out[o + 2] = Math.round(cb);
      }
      out[o + 3] = Math.round(a * 255);
    }
  }
  return { buffer: out, width: w, height: h };
}

async function writePng(rgba, file, targetWidth) {
  const pipeline = sharp(rgba.buffer, {
    raw: { width: rgba.width, height: rgba.height, channels: 4 },
  });
  if (targetWidth && rgba.width > targetWidth) {
    pipeline.resize({ width: targetWidth, kernel: "lanczos3" });
  }
  await pipeline.png({ compressionLevel: 9, palette: false }).toFile(file);
  const meta = await sharp(file).metadata();
  console.log(
    `${path.basename(file).padEnd(20)} ${String(meta.width).padStart(4)}x${String(meta.height).padEnd(4)} ratio ${(meta.width / meta.height).toFixed(3)}  ${(fs.statSync(file).size / 1024).toFixed(1)} kB`,
  );
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true });

  const { data, info } = await sharp(SRC).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;

  const box = contentBox(data, width, height, channels);
  console.log(
    "artwork box",
    box,
    "ratio",
    ((box.maxX - box.minX + 1) / (box.maxY - box.minY + 1)).toFixed(3),
  );

  const full = buildRgba(data, width, height, channels, box, "dark");
  const light = buildRgba(data, width, height, channels, box, "light");

  await writePng(full, path.join(OUT, "mi-logo.png"), 1000);
  await writePng(light, path.join(OUT, "mi-logo-light.png"), 1000);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
