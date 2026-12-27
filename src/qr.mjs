import { deflateSync } from 'node:zlib';
import { encode } from 'uqr';
import { escapeHtml } from './html.mjs';

/**
 * QR code for the card's URL, rendered at build time as SVG (for the page and
 * printing) and PNG (easy to save to a phone's photos).
 *
 * Always dark on light with a 4-module quiet zone: inverted or low-contrast
 * codes fail on some scanners, so the accent color never touches the modules.
 */
const QUIET_ZONE = 4;

/** @returns {boolean[][]} Square matrix, `true` = dark module, quiet zone included. */
export function qrMatrix(text) {
  return encode(text, { ecc: 'M', border: QUIET_ZONE }).data;
}

/** Crisp, scalable SVG: one path, horizontal runs of dark modules merged. */
export function qrSvg(matrix, { title } = {}) {
  const n = matrix.length;
  let d = '';
  matrix.forEach((row, y) => {
    for (let x = 0; x < n; x++) {
      if (!row[x]) continue;
      const start = x;
      while (x + 1 < n && row[x + 1]) x++;
      d += `M${start} ${y}h${x - start + 1}v1H${start}z`;
    }
  });
  const label = title ? `<title>${escapeHtml(title)}</title>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n} ${n}" width="${n * 10}" height="${n * 10}" shape-rendering="crispEdges">${label}<rect width="${n}" height="${n}" fill="#fff"/><path fill="#000" d="${d}"/></svg>\n`;
}

const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});

function crc32(buffer) {
  let c = 0xffffffff;
  for (const byte of buffer) c = CRC_TABLE[(c ^ byte) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([length, body, crc]);
}

/** 8-bit grayscale PNG, scaled with whole pixels per module so edges stay sharp. */
export function qrPng(matrix, { minSize = 1024 } = {}) {
  const n = matrix.length;
  const scale = Math.ceil(minSize / n);
  const width = n * scale;

  const raw = Buffer.alloc((width + 1) * width);
  for (let y = 0; y < width; y++) {
    const row = matrix[Math.floor(y / scale)];
    const offset = y * (width + 1); // first byte of each row: filter type 0
    for (let x = 0; x < width; x++) raw[offset + 1 + x] = row[Math.floor(x / scale)] ? 0 : 255;
  }

  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(width, 4);
  header[8] = 8; // bit depth
  header[9] = 0; // color type: grayscale

  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}
