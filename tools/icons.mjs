// Original minimalist JIS Rirekisho icon for jp-rirekisho.
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

function inRoundRect(x, y, rx, ry, rw, rh, r) {
  if (x < rx || x > rx + rw || y < ry || y > ry + rh) return false;
  const cx = Math.max(rx + r, Math.min(x, rx + rw - r));
  const cy = Math.max(ry + r, Math.min(y, ry + rh - r));
  return (x - cx) ** 2 + (y - cy) ** 2 <= r * r;
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const bg = 0x345747;
  const paper = 0xf5f3ec;
  const line = 0x2c382f;
  const accent = 0x5c7c6c;

  // Sheet dimensions inside icon
  const sx = n * 0.21;
  const sy = n * 0.14;
  const sw = n * 0.58;
  const sh = n * 0.72;
  const sr = n * 0.04;

  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const px = x + 0.5;
      const py = y + 0.5;
      let color = bg;

      if (inRoundRect(px, py, sx, sy, sw, sh, sr)) {
        color = paper;
        // Photo frame box top-right of the sheet
        const fx = sx + sw * 0.62;
        const fy = sy + sh * 0.13;
        const fw = sw * 0.26;
        const fh = sh * 0.26;
        const stroke = Math.max(1.5, n * 0.018);

        if (px >= fx && px <= fx + fw && py >= fy && py <= fy + fh) {
          if (px < fx + stroke || px > fx + fw - stroke || py < fy + stroke || py > fy + fh - stroke) {
            color = line;
          } else {
            color = 0xe3e0d3;
          }
        }

        // Title bar & form lines
        const lx = sx + sw * 0.12;
        const lwShort = sw * 0.40;
        const lwFull = sw * 0.76;
        const hThick = Math.max(2, n * 0.032);
        const hThin = Math.max(1.5, n * 0.02);

        if (px >= lx && px <= lx + lwShort && py >= sy + sh * 0.14 && py <= sy + sh * 0.14 + hThick) {
          color = line;
        } else if (px >= lx && px <= lx + lwShort && py >= sy + sh * 0.25 && py <= sy + sh * 0.25 + hThin) {
          color = accent;
        } else if (px >= lx && px <= lx + lwShort && py >= sy + sh * 0.34 && py <= sy + sh * 0.34 + hThin) {
          color = accent;
        } else if (px >= lx && px <= lx + lwFull && py >= sy + sh * 0.50 && py <= sy + sh * 0.50 + hThin) {
          color = line;
        } else if (px >= lx && px <= lx + lwFull && py >= sy + sh * 0.62 && py <= sy + sh * 0.62 + hThin) {
          color = accent;
        } else if (px >= lx && px <= lx + lwFull && py >= sy + sh * 0.74 && py <= sy + sh * 0.74 + hThin) {
          color = accent;
        } else if (px >= lx && px <= lx + lwFull * 0.65 && py >= sy + sh * 0.85 && py <= sy + sh * 0.85 + hThin) {
          color = accent;
        }
      }

      data.writeUIntBE(color, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
