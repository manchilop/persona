import assert from 'node:assert/strict';
import { inflateSync } from 'node:zlib';
import { describe, it } from 'node:test';
import jsQR from 'jsqr';
import { qrMatrix, qrPng, qrSvg } from '../src/qr.mjs';

const URL = 'https://manchilop.github.io/persona/';

/** Decodes the 8-bit grayscale PNGs written by qrPng into RGBA pixels for jsQR. */
function decodePng(png) {
  assert.deepEqual([...png.subarray(0, 8)], [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  let offset = 8;
  let width;
  const idat = [];
  while (offset < png.length) {
    const length = png.readUInt32BE(offset);
    const type = png.toString('ascii', offset + 4, offset + 8);
    const data = png.subarray(offset + 8, offset + 8 + length);
    if (type === 'IHDR') width = data.readUInt32BE(0);
    if (type === 'IDAT') idat.push(data);
    offset += 12 + length;
  }
  const raw = inflateSync(Buffer.concat(idat));
  const rgba = new Uint8ClampedArray(width * width * 4);
  for (let y = 0; y < width; y++) {
    for (let x = 0; x < width; x++) {
      const v = raw[y * (width + 1) + 1 + x];
      rgba.set([v, v, v, 255], (y * width + x) * 4);
    }
  }
  return { width, rgba };
}

/** Rebuilds the module matrix from the runs in the SVG path. */
function svgToMatrix(svg) {
  const n = Number(svg.match(/viewBox="0 0 (\d+) \1"/)[1]);
  const matrix = Array.from({ length: n }, () => Array(n).fill(false));
  for (const [, x, y, w] of svg.matchAll(/M(\d+) (\d+)h(\d+)/g)) {
    for (let i = 0; i < Number(w); i++) matrix[Number(y)][Number(x) + i] = true;
  }
  return matrix;
}

describe('QR code', () => {
  it('keeps a 4-module light quiet zone', () => {
    const matrix = qrMatrix(URL);
    const n = matrix.length;
    for (let i = 0; i < n; i++) {
      for (const [x, y] of [[i, 0], [i, 3], [0, i], [3, i], [i, n - 1], [n - 1, i]]) {
        assert.equal(matrix[y][x], false);
      }
    }
  });

  it('renders a PNG that scanners decode back to the URL', () => {
    const { width, rgba } = decodePng(qrPng(qrMatrix(URL)));
    assert.ok(width >= 1024, `PNG is ${width}px wide`);
    assert.equal(jsQR(rgba, width, width)?.data, URL);
  });

  it('renders an SVG with exactly the modules of the matrix', () => {
    const matrix = qrMatrix(URL);
    const svg = qrSvg(matrix, { title: 'a <b>' });
    assert.deepEqual(svgToMatrix(svg), matrix);
    assert.match(svg, /<title>a &lt;b&gt;<\/title>/);
    assert.match(svg, /shape-rendering="crispEdges"/);
  });
});
