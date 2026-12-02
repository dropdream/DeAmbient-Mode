// Genera ambiente/icon.png (512x512) sin dependencias: degradado aurora con un círculo.
const fs = require('fs');
const zlib = require('zlib');
const path = require('path');

const S = 512;
const raw = Buffer.alloc((S * 4 + 1) * S);
for (let y = 0; y < S; y++) {
  raw[y * (S * 4 + 1)] = 0;
  for (let x = 0; x < S; x++) {
    const u = x / S, v = y / S;
    let r = 10 + 60 * u + 120 * Math.exp(-((u - .25) ** 2 + (v - .7) ** 2) * 6);
    let g = 14 + 110 * Math.exp(-((u - .7) ** 2 + (v - .3) ** 2) * 5);
    let b = 40 + 150 * v + 60 * Math.exp(-((u - .7) ** 2 + (v - .3) ** 2) * 5);
    const d = Math.hypot(x - S / 2, y - S / 2);
    if (Math.abs(d - 150) < 9) { r = g = b = 240; }
    const o = y * (S * 4 + 1) + 1 + x * 4;
    raw[o] = Math.min(255, r); raw[o + 1] = Math.min(255, g); raw[o + 2] = Math.min(255, b); raw[o + 3] = 255;
  }
}

const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc = buf => { let c = 0xffffffff; for (const b of buf) c = crcTable[(c ^ b) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const chunk = (type, data) => {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const c = Buffer.alloc(4); c.writeUInt32BE(crc(td));
  return Buffer.concat([len, td, c]);
};
const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(S, 0); ihdr.writeUInt32BE(S, 4); ihdr[8] = 8; ihdr[9] = 6;
const png = Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))
]);
const out = path.join(__dirname, '..', 'ambiente', 'icon.png');
fs.writeFileSync(out, png);
console.log('icon:', out);
