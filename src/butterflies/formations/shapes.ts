import { mulberry32 } from '../../world/random';

/** Target points for a word, sampled from text rendered to a canvas, placed in the sky. */
export function textPoints(text: string, count: number, seed = 4): Float32Array {
  const W = 512;
  const H = 160;
  const out = new Float32Array(count * 3);
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return out;

  ctx.font = 'bold 120px sans-serif';
  const width = ctx.measureText(text).width;
  const scale = Math.min(1, (W - 20) / Math.max(width, 1));
  ctx.font = `bold ${120 * scale}px sans-serif`;
  ctx.fillStyle = '#000';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, W / 2, H / 2);

  const data = ctx.getImageData(0, 0, W, H).data;
  const pixels: [number, number][] = [];
  for (let y = 0; y < H; y += 2) {
    for (let x = 0; x < W; x += 2) {
      if (data[(y * W + x) * 4 + 3] > 128) pixels.push([x, y]);
    }
  }
  if (pixels.length === 0) return out;

  const rnd = mulberry32(seed);
  for (let i = pixels.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [pixels[i], pixels[j]] = [pixels[j], pixels[i]];
  }
  for (let k = 0; k < count; k++) {
    const [px, py] = pixels[k % pixels.length];
    out[k * 3] = (px / W - 0.5) * 18 + (rnd() - 0.5) * 0.2;
    out[k * 3 + 1] = 4.5 - (py / H - 0.5) * 5 + (rnd() - 0.5) * 0.2;
    out[k * 3 + 2] = -6;
  }
  return out;
}

/** Target points filling a heart, using the implicit curve (x²+y²−1)³ − x²y³ ≤ 0. */
export function heartPoints(count: number, seed = 9): Float32Array {
  const out = new Float32Array(count * 3);
  const rnd = mulberry32(seed);
  let k = 0;
  let guard = 0;
  while (k < count && guard++ < count * 200) {
    const x = (rnd() - 0.5) * 2.8;
    const y = (rnd() - 0.5) * 2.8;
    const f = Math.pow(x * x + y * y - 1, 3) - x * x * y * y * y;
    if (f > 0) continue;
    out[k * 3] = x * 3.8;
    out[k * 3 + 1] = 4.6 + y * 3.4;
    out[k * 3 + 2] = -6;
    k++;
  }
  return out;
}
