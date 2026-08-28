// Renders the TenisTrack ball-and-seam mark to PNG icons with no dependencies
// beyond Node's built-in zlib (a minimal PNG encoder + a pixel-math drawer).
// Re-run with `node scripts/generate-icons.mjs` if the mark ever changes.
import { deflateSync } from "node:zlib";
import { writeFileSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(__dirname, "..", "public", "icons");
mkdirSync(outDir, { recursive: true });

const INK = [0x14, 0x18, 0x1a];
const ACE = [0xc9, 0xdb, 0x4a];

function mix(c1, c2, t) {
  return c1.map((v, i) => Math.round(v + (c2[i] - v) * t));
}

/** Renders the tennis-ball mark into an RGBA buffer, size x size, with `pad` px of margin. */
function renderMark(size, pad, opaqueBg = true) {
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - pad;
  const seamTop = cy - r;
  const seamBottom = cy + r;
  const seamHalfWidth = Math.max(1.6, r * 0.045);
  const bulge = r * 0.577;
  const baseX = r * 0.833;

  const pixels = new Uint8ClampedArray(size * size * 4);
  const SS = 3; // supersample factor for anti-aliasing

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let rAcc = 0;
      let gAcc = 0;
      let bAcc = 0;
      let aAcc = 0;
      for (let sy = 0; sy < SS; sy++) {
        for (let sx = 0; sx < SS; sx++) {
          const px = x + (sx + 0.5) / SS;
          const py = y + (sy + 0.5) / SS;
          const dx = px - cx;
          const dy = py - cy;
          const dist = Math.sqrt(dx * dx + dy * dy);
          let color;
          let alpha = 255;
          if (dist > r + 1) {
            color = INK;
            if (!opaqueBg) alpha = 0;
          } else {
            const edge = dist - r;
            const t = Math.max(0, Math.min(1, (dist - (r - 0.7)) / 1.4));
            const frac = Math.sin(
              (Math.PI * (Math.max(seamTop, Math.min(seamBottom, py)) - seamTop)) /
                (seamBottom - seamTop),
            );
            const xLeft = cx - baseX + bulge * frac;
            const xRight = cx + baseX - bulge * frac;
            const dSeam = Math.min(Math.abs(px - xLeft), Math.abs(px - xRight));
            const feather = 1.0;
            const seamT = Math.max(
              0,
              Math.min(1, (seamHalfWidth + feather / 2 - dSeam) / feather),
            );
            const ball = mix(ACE, INK, seamT);
            color = edge > -0.7 ? mix(ball, INK, t) : ball;
          }
          rAcc += color[0];
          gAcc += color[1];
          bAcc += color[2];
          aAcc += alpha;
        }
      }
      const n = SS * SS;
      const i = (y * size + x) * 4;
      pixels[i] = rAcc / n;
      pixels[i + 1] = gAcc / n;
      pixels[i + 2] = bAcc / n;
      pixels[i + 3] = aAcc / n;
    }
  }
  return pixels;
}

function crc32(buf) {
  let c;
  const table = crc32.table ?? (crc32.table = (() => {
    const t = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      t[n] = c >>> 0;
    }
    return t;
  })());
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) crc = table[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const typeBuf = Buffer.from(type, "ascii");
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])));
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function encodePng(pixels, size) {
  const raw = Buffer.alloc(size * (size * 4 + 1));
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0; // filter: none
    pixels.subarray(y * size * 4, (y + 1) * size * 4).forEach((v, i) => {
      raw[y * (size * 4 + 1) + 1 + i] = v;
    });
  }
  const idat = deflateSync(raw, { level: 9 });

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // color type: RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  return Buffer.concat([
    signature,
    chunk("IHDR", ihdr),
    chunk("IDAT", idat),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

function writeIcon(filename, size, pad, opaqueBg = true) {
  const pixels = renderMark(size, pad, opaqueBg);
  const png = encodePng(pixels, size);
  writeFileSync(path.join(outDir, filename), png);
  console.log(`wrote ${filename} (${size}x${size})`);
}

writeIcon("icon-192.png", 192, 0);
writeIcon("icon-512.png", 512, 0);
writeIcon("icon-512-maskable.png", 512, 60); // extra padding for maskable safe zone
writeIcon("apple-touch-icon.png", 180, 0);
writeIcon("favicon-32.png", 32, 1);
