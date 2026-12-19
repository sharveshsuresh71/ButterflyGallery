import { mulberry32 } from './random';

/** Fixed landmarks of the garden. */
export const POND = { x: -4, z: -5, r: 4 };
export const CLIFF_TOP = 4.2;
export const CLIFF = { x: -4, z: -11 };

export function nearPond(x: number, z: number, clearance = 1) {
  return Math.hypot(x - POND.x, z - POND.z) < POND.r + clearance;
}

export function nearCliff(x: number, z: number) {
  return z < -8 && x > -10 && x < 2;
}

export function isFree(x: number, z: number, clearance = 0) {
  return !nearPond(x, z, clearance) && !nearCliff(x, z);
}

const FLOWER_COLORS = ['#ff8fb1', '#ffd166', '#9d8df1', '#ffffff', '#ff7a59'];

export function placeFlowers(count: number, seed = 21) {
  const rnd = mulberry32(seed);
  const out: { x: number; z: number; color: string }[] = [];
  let guard = 0;
  while (out.length < count && guard++ < count * 20) {
    const r = Math.sqrt(rnd()) * 38;
    const a = rnd() * Math.PI * 2;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    if (!isFree(x, z, 0.6)) continue;
    out.push({ x, z, color: FLOWER_COLORS[Math.floor(rnd() * FLOWER_COLORS.length)] });
  }
  return out;
}

export function placeTrees(count: number, seed = 8) {
  const rnd = mulberry32(seed);
  const out: { x: number; z: number; scale: number; seed: number }[] = [];
  let guard = 0;
  while (out.length < count && guard++ < 2000) {
    const r = 9 + Math.sqrt(rnd()) * 34;
    const a = rnd() * Math.PI * 2;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    if (!isFree(x, z, 4)) continue;
    if (out.some((t) => Math.hypot(t.x - x, t.z - z) < 6)) continue;
    out.push({ x, z, scale: 0.8 + rnd() * 0.5, seed: rnd() * 10 });
  }
  return out;
}
