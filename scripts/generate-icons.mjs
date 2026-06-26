// Renders the Truthbuster "Magnifier" mark to the PWA icons
// (public/icons/icon-192.png and icon-512.png) using only Node's built-in zlib
// — no image dependencies. The mark is rasterized from its geometric primitives
// with supersampled anti-aliasing, in the hero colorway (white lens + mint
// anomaly spike on near-black ink), per the brand handoff.
import zlib from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// ── Hero colorway (default home-screen icon — highest contrast) ─────────────
const BG = [0x0a, 0x14, 0x13]; // ink
const FG = [0xff, 0xff, 0xff]; // lens + handle (currentColor)
const ACCENT = [0x5e, 0xea, 0xd4]; // anomaly spike (mint)

const OUT_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '../public/icons');

// ── Mark geometry, in the 100×100 viewBox from the handoff ──────────────────
const LENS = { cx: 42, cy: 42, r: 27, sw: 8 };
const HANDLE = { a: [61, 61], b: [85, 85], sw: 11 };
const SPIKE = {
  pts: [
    [27, 46],
    [36, 46],
    [42, 28],
    [47, 56],
    [53, 46],
    [58, 46],
  ],
  sw: 5.5,
};

// Distance from point (px,py) to segment (a→b). Gives round caps/joins for free.
function segDist(px, py, ax, ay, bx, by) {
  const vx = bx - ax;
  const vy = by - ay;
  const wx = px - ax;
  const wy = py - ay;
  const c1 = vx * wx + vy * wy;
  if (c1 <= 0) return Math.hypot(px - ax, py - ay);
  const c2 = vx * vx + vy * vy;
  if (c2 <= c1) return Math.hypot(px - bx, py - by);
  const t = c1 / c2;
  return Math.hypot(px - (ax + t * vx), py - (ay + t * vy));
}

// Colour of the mark at a point in viewBox coordinates. Paint order matches the
// SVG: lens + handle, then the spike on top.
function colorAt(x, y) {
  for (let i = 0; i < SPIKE.pts.length - 1; i++) {
    const [ax, ay] = SPIKE.pts[i];
    const [bx, by] = SPIKE.pts[i + 1];
    if (segDist(x, y, ax, ay, bx, by) <= SPIKE.sw / 2) return ACCENT;
  }
  if (segDist(x, y, HANDLE.a[0], HANDLE.a[1], HANDLE.b[0], HANDLE.b[1]) <= HANDLE.sw / 2) return FG;
  if (Math.abs(Math.hypot(x - LENS.cx, y - LENS.cy) - LENS.r) <= LENS.sw / 2) return FG;
  return BG;
}

// Render an RGB buffer for a square icon. The mark occupies ~60% of the tile and
// is centered on the lens (its visual anchor), with the handle trailing into the
// corner. ss = supersampling factor for anti-aliasing.
function renderRGB(size, ss) {
  const s = (0.6 * size) / 100; // viewBox unit → device px
  const tx = size / 2 - LENS.cx * s;
  const ty = size / 2 - LENS.cy * s;
  const out = Buffer.alloc(size * size * 3);
  const n = ss * ss;

  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      let r = 0;
      let g = 0;
      let b = 0;
      for (let sy = 0; sy < ss; sy++) {
        for (let sx = 0; sx < ss; sx++) {
          const vx = (px + (sx + 0.5) / ss - tx) / s;
          const vy = (py + (sy + 0.5) / ss - ty) / s;
          const c = colorAt(vx, vy);
          r += c[0];
          g += c[1];
          b += c[2];
        }
      }
      const idx = (py * size + px) * 3;
      out[idx] = Math.round(r / n);
      out[idx + 1] = Math.round(g / n);
      out[idx + 2] = Math.round(b / n);
    }
  }
  return out;
}

// ── Minimal PNG encoder (truecolor, no dependencies) ────────────────────────
function crc32(buf) {
  let c = ~0;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
  }
  return ~c >>> 0;
}

function chunk(type, data) {
  const t = Buffer.from(type, 'ascii');
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([t, data])));
  return Buffer.concat([len, t, data, crc]);
}

function png(size, rgb) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // color type: truecolor

  const stride = size * 3;
  const raw = Buffer.alloc((stride + 1) * size);
  for (let y = 0; y < size; y++) {
    raw[y * (stride + 1)] = 0; // filter type 0 (none)
    rgb.copy(raw, y * (stride + 1) + 1, y * stride, y * stride + stride);
  }
  const idat = zlib.deflateSync(raw);

  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', idat),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

mkdirSync(OUT_DIR, { recursive: true });
for (const size of [192, 512]) {
  const file = resolve(OUT_DIR, `icon-${size}.png`);
  writeFileSync(file, png(size, renderRGB(size, 4)));
  console.log(`wrote ${file}`);
}
