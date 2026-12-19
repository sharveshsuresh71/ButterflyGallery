import { mulberry32 } from '../../world/random';
import { placeFlowers } from '../../world/layout';

export const FLOCK_COUNT = 160;

const BOX = { minX: -22, maxX: 22, minY: 2.2, maxY: 9, minZ: -20, maxZ: 6 };
const NEIGHBOUR_R2 = 16;
const SEP_R2 = 1.5;
const PERCH_Y = 0.85;
const FLOWERS = placeFlowers(420); // same layout as the garden's flowers

export const STATE_FLYING = 0;
export const STATE_APPROACH = 1;
export const STATE_PERCHED = 2;

/**
 * Boid flock with flower landings.
 * Flying: separation, alignment, cohesion, wander, kept inside a box.
 * Approach: steer to a flower. Perched: sit still for a few seconds, then take off.
 * Formation: all butterflies steer to target points and do not land.
 * `energy` (0..1) from music makes the flight livelier.
 */
export class Flock {
  readonly count: number;
  readonly pos: Float32Array;
  readonly vel: Float32Array;
  readonly phase: Float32Array;
  readonly state: Uint8Array;
  readonly flower: Int32Array;
  readonly timer: Float32Array;
  energy = 0;
  private targets: Float32Array | null = null;
  private rnd = mulberry32(11);

  constructor(count = FLOCK_COUNT, seed = 3) {
    this.count = count;
    this.pos = new Float32Array(count * 3);
    this.vel = new Float32Array(count * 3);
    this.phase = new Float32Array(count);
    this.state = new Uint8Array(count);
    this.flower = new Int32Array(count).fill(-1);
    this.timer = new Float32Array(count);
    const r = mulberry32(seed);
    for (let i = 0; i < count; i++) {
      const ix = i * 3;
      this.pos[ix] = BOX.minX + (BOX.maxX - BOX.minX) * r();
      this.pos[ix + 1] = BOX.minY + (BOX.maxY - BOX.minY) * r();
      this.pos[ix + 2] = BOX.minZ + (BOX.maxZ - BOX.minZ) * r();
      this.vel[ix] = (r() - 0.5) * 2;
      this.vel[ix + 1] = (r() - 0.5) * 0.5;
      this.vel[ix + 2] = (r() - 0.5) * 2;
      this.phase[i] = r() * Math.PI * 2;
    }
  }

  setTargets(targets: Float32Array | null) {
    this.targets = targets;
    if (targets) {
      // Formation: everyone takes off and flies to the shape.
      for (let i = 0; i < this.count; i++) {
        this.state[i] = STATE_FLYING;
        this.flower[i] = -1;
      }
    }
  }

  update(dt: number, time: number) {
    const n = this.count;
    const p = this.pos;
    const v = this.vel;
    const step = Math.min(dt, 0.05);
    const formation = this.targets !== null;
    const tg = this.targets;
    const e = this.energy;

    for (let i = 0; i < n; i++) {
      const ix = i * 3;

      // Perched: stay put, then take off.
      if (this.state[i] === STATE_PERCHED) {
        const f = FLOWERS[this.flower[i]];
        p[ix] = f.x;
        p[ix + 1] = PERCH_Y;
        p[ix + 2] = f.z;
        this.timer[i] -= step;
        if (this.timer[i] <= 0) {
          this.state[i] = STATE_FLYING;
          this.flower[i] = -1;
          v[ix + 1] = 2.2;
        }
        continue;
      }

      let ax = 0;
      let ay = 0;
      let az = 0;

      if (this.state[i] === STATE_APPROACH) {
        const f = FLOWERS[this.flower[i]];
        const dx = f.x - p[ix];
        const dy = PERCH_Y - p[ix + 1];
        const dz = f.z - p[ix + 2];
        if (Math.hypot(dx, dy, dz) < 0.25) {
          this.state[i] = STATE_PERCHED;
          this.timer[i] = 3 + this.rnd() * 4;
          p[ix] = f.x;
          p[ix + 1] = PERCH_Y;
          p[ix + 2] = f.z;
          continue;
        }
        ax = dx * 1.8 - v[ix] * 1.8;
        ay = dy * 1.8 - v[ix + 1] * 1.8;
        az = dz * 1.8 - v[ix + 2] * 1.8;
      } else if (formation && tg) {
        const k = 2.4;
        ax = (tg[ix] - p[ix]) * k - v[ix] * 1.6;
        ay = (tg[ix + 1] - p[ix + 1]) * k - v[ix + 1] * 1.6;
        az = (tg[ix + 2] - p[ix + 2]) * k - v[ix + 2] * 1.6;
        ax += Math.sin(time * 2 + this.phase[i]) * 0.25;
        ay += Math.cos(time * 2.4 + this.phase[i]) * 0.2;
      } else {
        // Occasionally decide to land on a flower.
        if (this.rnd() < 0.0002 * (1 + e * 3)) {
          this.state[i] = STATE_APPROACH;
          this.flower[i] = Math.floor(this.rnd() * FLOWERS.length);
        }
        let sx = 0;
        let sy = 0;
        let sz = 0;
        let avx = 0;
        let avy = 0;
        let avz = 0;
        let cx = 0;
        let cy = 0;
        let cz = 0;
        let cnt = 0;
        for (let j = 0; j < n; j++) {
          if (j === i) continue;
          const jx = j * 3;
          const dx = p[jx] - p[ix];
          const dy = p[jx + 1] - p[ix + 1];
          const dz = p[jx + 2] - p[ix + 2];
          const d2 = dx * dx + dy * dy + dz * dz;
          if (d2 < NEIGHBOUR_R2) {
            cnt++;
            avx += v[jx];
            avy += v[jx + 1];
            avz += v[jx + 2];
            cx += p[jx];
            cy += p[jx + 1];
            cz += p[jx + 2];
            if (d2 < SEP_R2 && d2 > 1e-6) {
              sx -= dx / d2;
              sy -= dy / d2;
              sz -= dz / d2;
            }
          }
        }
        if (cnt > 0) {
          ax += (avx / cnt - v[ix]) * 0.8 + (cx / cnt - p[ix]) * 0.15;
          ay += (avy / cnt - v[ix + 1]) * 0.8 + (cy / cnt - p[ix + 1]) * 0.15;
          az += (avz / cnt - v[ix + 2]) * 0.8 + (cz / cnt - p[ix + 2]) * 0.15;
        }
        ax += sx * 1.6;
        ay += sy * 1.6;
        az += sz * 1.6;

        const ph = this.phase[i];
        const wander = 0.6 * (1 + 2 * e);
        ax += Math.sin(time * 0.6 + ph * 3) * wander;
        ay += Math.sin(time * 0.9 + ph) * 0.3 * (1 + e);
        az += Math.cos(time * 0.5 + ph * 2) * wander;

        if (p[ix] < BOX.minX + 2) ax += 1.5;
        if (p[ix] > BOX.maxX - 2) ax -= 1.5;
        if (p[ix + 1] < BOX.minY + 0.5) ay += 1.0;
        if (p[ix + 1] > BOX.maxY - 0.5) ay -= 1.0;
        if (p[ix + 2] < BOX.minZ + 2) az += 1.5;
        if (p[ix + 2] > BOX.maxZ - 2) az -= 1.5;
      }

      v[ix] += ax * step;
      v[ix + 1] += ay * step;
      v[ix + 2] += az * step;

      const speed = Math.hypot(v[ix], v[ix + 1], v[ix + 2]);
      const minS = formation ? 0 : 1.2;
      const maxS = formation ? 5 : 3.2 + 2 * e;
      if (speed > maxS) {
        const s = maxS / speed;
        v[ix] *= s;
        v[ix + 1] *= s;
        v[ix + 2] *= s;
      } else if (speed < minS && speed > 1e-6) {
        const s = minS / speed;
        v[ix] *= s;
        v[ix + 1] *= s;
        v[ix + 2] *= s;
      }

      p[ix] += v[ix] * step;
      p[ix + 1] += v[ix + 1] * step;
      p[ix + 2] += v[ix + 2] * step;
    }
  }
}
