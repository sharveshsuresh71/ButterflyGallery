import { useEffect, useMemo, useRef, useState } from 'react';
import { mulberry32 } from '../world/random';
import { PALETTES, Palette } from './palettes';
import { tracking, startTracking, stopTracking } from '../tracking/tracker';
import { TrackedModel } from '../tracking/TrackedModel';

/** Letterbloom: typed letters grow poppy stems that weave over and under the type. Created by Sharvesh. */

type Vec = [number, number];

interface Stem {
  p0: Vec;
  c: Vec;
  p1: Vec;
  delay: number;
  dur: number;
  R: number;
  rot: number;
  front: boolean; // drawn over the letters (true) or behind them (false)
}
export interface Letter {
  ch: string;
  born: number;
  stems: Stem[];
}
export interface Visitor {
  x: number;
  y: number;
  poppy: number; // index into last frame's poppy positions, -1 = none
  perched: boolean;
  seed: number;
}

/** The drawing calls Letterbloom uses. Implemented by a canvas and by an SVG recorder. */
export interface Drawable {
  fillStyle: string;
  strokeStyle: string;
  lineWidth: number;
  lineCap: string;
  font: string;
  textAlign: string;
  textBaseline: string;
  fillRect(x: number, y: number, w: number, h: number): void;
  beginPath(): void;
  moveTo(x: number, y: number): void;
  lineTo(x: number, y: number): void;
  ellipse(x: number, y: number, rx: number, ry: number, rot: number, a0: number, a1: number): void;
  arc(x: number, y: number, r: number, a0: number, a1: number): void;
  fill(): void;
  stroke(): void;
  fillText(text: string, x: number, y: number): void;
}

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const easeOut = (t: number) => 1 - Math.pow(1 - clamp(t), 3);
const FONT = (size: number) => `600 ${size}px "Playfair Display", Georgia, serif`;
export const POSTER = { size: 1080, T: 6 };

function makeStems(seed: number, count: number, startDelay: number): Stem[] {
  const r = mulberry32(seed);
  const out: Stem[] = [];
  for (let k = 0; k < count; k++) {
    const x0 = (r() - 0.5) * 0.5;
    const y0 = -0.05;
    const lean = (r() - 0.5) * 0.45;
    const h = 0.75 + r() * 0.6;
    const x1 = x0 + lean;
    const y1 = -h;
    out.push({
      p0: [x0, y0],
      c: [(x0 + x1) / 2 + (r() - 0.5) * 0.4, (y0 + y1) / 2],
      p1: [x1, y1],
      delay: startDelay + k * 0.15 + r() * 0.1,
      dur: 0.8,
      R: 0.16 + r() * 0.08,
      rot: r() * Math.PI,
      front: r() < 0.5,
    });
  }
  return out;
}

function drawPoppy(ctx: Drawable, x: number, y: number, R: number, open: number, rot: number, p: Palette) {
  for (let k = 0; k < 4; k++) {
    const a = rot + (k * Math.PI) / 2;
    ctx.beginPath();
    ctx.ellipse(
      x + Math.cos(a) * R * 0.5 * open,
      y + Math.sin(a) * R * 0.5 * open,
      R * 0.62 * Math.max(0.05, open),
      R * 0.55 * Math.max(0.05, open),
      a,
      0,
      Math.PI * 2,
    );
    ctx.fillStyle = p.flower;
    ctx.fill();
  }
  ctx.beginPath();
  ctx.arc(x, y, R * 0.22 * open, 0, Math.PI * 2);
  ctx.fillStyle = p.core;
  ctx.fill();
}

function drawStem(
  ctx: Drawable,
  s: Stem,
  cx: number,
  baseY: number,
  S: number,
  lt: number,
  p: Palette,
  hand: Vec | null,
  poppyOut: Vec[] | null,
) {
  const local = lt - s.delay;
  const prog = easeOut(local / s.dur);
  if (prog <= 0) return;
  const p0: Vec = [cx + s.p0[0] * S, baseY + s.p0[1] * S];
  const c: Vec = [cx + s.c[0] * S, baseY + s.c[1] * S];
  let p1: Vec = [cx + s.p1[0] * S, baseY + s.p1[1] * S];
  if (hand) {
    // Stem tips lean toward the hand (or the synthetic breathing point).
    const dx = clamp((hand[0] - p1[0]) / (S * 3));
    const dy = clamp((hand[1] - p1[1]) / (S * 3));
    p1 = [p1[0] + dx * S * 0.3, p1[1] + dy * S * 0.15];
  }
  ctx.beginPath();
  ctx.moveTo(p0[0], p0[1]);
  for (let k = 1; k <= 40; k++) {
    const u = (k / 40) * prog;
    const a = (1 - u) * (1 - u);
    const b = 2 * (1 - u) * u;
    const d = u * u;
    ctx.lineTo(a * p0[0] + b * c[0] + d * p1[0], a * p0[1] + b * c[1] + d * p1[1]);
    if (k / 40 >= prog) break;
  }
  ctx.stroke();
  if (prog >= 1) {
    const open = easeOut((local - s.dur) / 0.7);
    drawPoppy(ctx, p1[0], p1[1], s.R * S, open, s.rot, p);
    poppyOut?.push(p1);
  }
}

function drawVisitor(ctx: Drawable, v: Visitor, t: number, p: Palette, S: number) {
  const s = Math.max(14, 0.15 * S);
  const flap = v.perched ? 0.25 + 0.15 * Math.sin(t * 0.9 + v.seed) : 0.4 + 0.6 * Math.abs(Math.cos(t * 17 + v.seed));
  ctx.fillStyle = p.type;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(v.x + side * s * 0.45 * flap, v.y - s * 0.1, s * 0.42 * flap, s * 0.3, side * 0.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.ellipse(v.x, v.y, s * 0.07, s * 0.46, 0, 0, Math.PI * 2);
  ctx.fill();
}

/** Draws one frame of the garden at time t (seconds). Used by the live view, the poster and every export. */
export function paint(
  ctx: Drawable,
  measure: CanvasRenderingContext2D,
  W: number,
  H: number,
  t: number,
  p: Palette,
  letters: Letter[],
  opts: { hand?: Vec | null; visitors?: Visitor[]; poppyOut?: Vec[] | null; placeholder?: boolean },
) {
  ctx.fillStyle = p.bg;
  ctx.fillRect(0, 0, W, H);

  if (!letters.length) {
    if (opts.placeholder) {
      ctx.fillStyle = p.type;
      ctx.font = '400 18px "DM Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('Type something to grow a garden.', W / 2, H / 2);
    }
    return;
  }

  measure.font = FONT(100);
  const ratios = letters.map((l) => Math.max(0.2, measure.measureText(l.ch).width / 100));
  const total = ratios.reduce((a, b) => a + b, 0);
  const S = Math.min(H * 0.28, (W * 0.8) / Math.max(total, 0.2));
  ctx.font = FONT(S);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  const baseY = H / 2 + S * 0.33;
  let x = W / 2 - (total * S) / 2;
  const centers = letters.map((_, i) => {
    const cx = x + (ratios[i] * S) / 2;
    x += ratios[i] * S;
    return cx;
  });

  ctx.lineCap = 'round';
  ctx.strokeStyle = p.stem;
  ctx.lineWidth = Math.max(1, S * 0.02);
  const hand = opts.hand ?? null;
  // Behind-the-letters stems first.
  letters.forEach((l, i) => {
    const lt = t - l.born;
    l.stems.forEach((s) => {
      if (!s.front) drawStem(ctx, s, centers[i], baseY, S, lt, p, hand, null);
    });
  });
  // The letters.
  ctx.fillStyle = p.type;
  letters.forEach((l, i) => {
    if (l.ch !== ' ') ctx.fillText(l.ch, centers[i], baseY);
  });
  // In-front stems, which weave over the letters. Poppies are collected here.
  const poppyOut = opts.poppyOut ?? null;
  if (poppyOut) poppyOut.length = 0;
  letters.forEach((l, i) => {
    const lt = t - l.born;
    l.stems.forEach((s) => {
      if (s.front) drawStem(ctx, s, centers[i], baseY, S, lt, p, hand, poppyOut);
    });
  });
  // Poppies on back stems are collected too, so visitors can land on them.
  if (poppyOut) {
    letters.forEach((l, i) => {
      const lt = t - l.born;
      l.stems.forEach((s) => {
        if (!s.front && lt - s.delay - s.dur >= 0) {
          poppyOut.push([centers[i] + s.p1[0] * S, baseY + s.p1[1] * S]);
        }
      });
    });
  }
  (opts.visitors ?? []).forEach((v) => drawVisitor(ctx, v, t, p, S));
}

/** Builds letters for a phrase. Grow: each letter appears in turn. Breathe: all at once. */
export function makeLetters(text: string, mode: 'grow' | 'breathe', seed: number): Letter[] {
  const chars = Array.from(text).slice(0, 40);
  let shown = 0;
  return chars.map((ch, i) => {
    const born = mode === 'grow' ? shown * 0.22 : 0;
    if (ch !== ' ') shown++;
    return { ch, born, stems: ch === ' ' ? [] : makeStems(seed + i * 977, 2, 0.05) };
  });
}

/** Minimal SVG recorder: captures the drawing calls as SVG elements. */
export class SvgRecorder implements Drawable {
  fillStyle = '#000';
  strokeStyle = '#000';
  lineWidth = 1;
  lineCap = 'round';
  font = '';
  textAlign = 'left';
  textBaseline = 'alphabetic';
  private items: string[] = [];
  private path = '';
  constructor(private w: number, private h: number) {}
  fillRect(x: number, y: number, w: number, h: number) {
    this.items.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${this.fillStyle}"/>`);
  }
  beginPath() {
    this.path = '';
  }
  moveTo(x: number, y: number) {
    this.path += `M${x.toFixed(2)} ${y.toFixed(2)} `;
  }
  lineTo(x: number, y: number) {
    this.path += `L${x.toFixed(2)} ${y.toFixed(2)} `;
  }
  ellipse(cx: number, cy: number, rx: number, ry: number, rot: number, a0: number, a1: number) {
    const n = 32;
    for (let k = 0; k <= n; k++) {
      const a = a0 + ((a1 - a0) * k) / n;
      const x = cx + rx * Math.cos(a) * Math.cos(rot) - ry * Math.sin(a) * Math.sin(rot);
      const y = cy + rx * Math.cos(a) * Math.sin(rot) + ry * Math.sin(a) * Math.cos(rot);
      this.path += `${k === 0 ? 'M' : 'L'}${x.toFixed(2)} ${y.toFixed(2)} `;
    }
    this.path += 'Z ';
  }
  arc(x: number, y: number, r: number, a0: number, a1: number) {
    this.ellipse(x, y, r, r, 0, a0, a1);
  }
  fill() {
    this.items.push(`<path d="${this.path}" fill="${this.fillStyle}"/>`);
  }
  stroke() {
    this.items.push(
      `<path d="${this.path}" fill="none" stroke="${this.strokeStyle}" stroke-width="${this.lineWidth}" stroke-linecap="round" stroke-linejoin="round"/>`,
    );
  }
  fillText(text: string, x: number, y: number) {
    const size = /(\d+(\.\d+)?)px/.exec(this.font)?.[1] ?? '16';
    const anchor = this.textAlign === 'center' ? 'middle' : 'start';
    const safe = text.replace(/&/g, '&amp;').replace(/</g, '&lt;');
    this.items.push(
      `<text x="${x}" y="${y}" font-family="Playfair Display, Georgia, serif" font-weight="600" font-size="${size}" text-anchor="${anchor}" fill="${this.fillStyle}">${safe}</text>`,
    );
  }
  toString() {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${this.w}" height="${this.h}" viewBox="0 0 ${this.w} ${this.h}">${this.items.join('')}</svg>`;
  }
}

function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function Letterbloom({ onExit }: { onExit: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const letters = useRef<Letter[]>([]);
  const visitors = useRef<Visitor[]>([]);
  const poppies = useRef<Vec[]>([]);
  const seedBase = useRef(Math.floor(Math.random() * 1e6));
  const origin = useRef(performance.now() / 1000);
  const now = () => performance.now() / 1000 - origin.current;

  const [mode, setMode] = useState<'type' | 'poster'>('type');
  const [paletteIndex, setPaletteIndex] = useState(0);
  const [preset, setPreset] = useState<'grow' | 'breathe'>('grow');
  const [posterText, setPosterText] = useState('red poppy');
  const [camOn, setCamOn] = useState(false);
  const [camError, setCamError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const palRef = useRef<Palette>(PALETTES[0]);
  palRef.current = PALETTES[paletteIndex];
  const pal = PALETTES[paletteIndex];

  const posterLetters = useMemo(
    () => makeLetters(posterText.trim() || ' ', preset, seedBase.current + 7),
    [posterText, preset],
  );
  const posterRef = useRef<Letter[]>(posterLetters);
  posterRef.current = posterLetters;
  const presetRef = useRef(preset);
  presetRef.current = preset;

  // Live garden (type mode) and poster preview loop.
  useEffect(() => {
    const cv = canvas.current!;
    const ctx = cv.getContext('2d')!;
    const measure = ctx;
    let raf = 0;
    let last = performance.now();

    if (mode === 'type') {
      const resize = () => {
        const dpr = window.devicePixelRatio || 1;
        cv.width = window.innerWidth * dpr;
        cv.height = window.innerHeight * dpr;
        cv.style.width = `${window.innerWidth}px`;
        cv.style.height = `${window.innerHeight}px`;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };
      resize();
      window.addEventListener('resize', resize);

      const frame = () => {
        const nowMs = performance.now();
        const dt = Math.min(0.05, (nowMs - last) / 1000);
        last = nowMs;
        const t = now();
        const W = window.innerWidth;
        const H = window.innerHeight;
        const p = palRef.current;
        const hand = tracking.hand.present ? ([tracking.hand.x * W, tracking.hand.y * H] as Vec) : null;
        paint(ctx as unknown as Drawable, measure, W, H, t, p, letters.current, {
          hand,
          visitors: visitors.current,
          poppyOut: poppies.current,
          placeholder: true,
        });
        // Visitors fly to their poppy, perch, or leave when it is gone.
        visitors.current.forEach((v) => {
          const target = v.poppy >= 0 ? poppies.current[v.poppy] : undefined;
          if (target) {
            const tx = target[0];
            const ty = target[1] - 12;
            if (!v.perched) {
              const dx = tx - v.x;
              const dy = ty - v.y;
              const d = Math.hypot(dx, dy);
              const sp = Math.min(420, 120 + d * 0.8) * dt;
              if (d <= sp) {
                v.x = tx;
                v.y = ty;
                v.perched = true;
              } else {
                v.x += (dx / d) * sp;
                v.y += (dy / d) * sp;
              }
            } else {
              v.x = tx;
              v.y = ty;
            }
          } else {
            v.perched = false;
            v.y -= 120 * dt;
            v.x += Math.sin(t + v.seed) * 20 * dt;
          }
        });
        visitors.current = visitors.current.filter((v) => v.y > -60);
        raf = requestAnimationFrame(frame);
      };
      raf = requestAnimationFrame(frame);

      const onClick = (e: MouseEvent) => {
        const list = poppies.current;
        let best = -1;
        let bestD = Infinity;
        list.forEach((pp, i) => {
          const d = Math.hypot(pp[0] - e.clientX, pp[1] - e.clientY);
          if (d < bestD) {
            bestD = d;
            best = i;
          }
        });
        const v: Visitor = { x: e.clientX, y: e.clientY, poppy: best >= 0 ? best : -1, perched: false, seed: Math.random() * 10 };
        visitors.current = [...visitors.current.slice(-5), v];
      };
      cv.addEventListener('click', onClick);

      const onKey = (e: KeyboardEvent) => {
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        const t = now();
        const list = letters.current;
        if (e.key === 'Backspace') {
          list.pop();
          e.preventDefault();
        } else if (e.key === 'Enter') {
          list.length = 0;
        } else if (e.key === ' ') {
          const last = list[list.length - 1];
          if (last) {
            const extra = makeStems(seedBase.current + list.length * 31 + Math.floor(t * 100), 3, 0);
            extra.forEach((s, k) => (s.delay += t - last.born + k * 0.12));
            last.stems.push(...extra);
          }
          list.push({ ch: ' ', born: t, stems: [] });
          e.preventDefault();
        } else if (e.key.length === 1) {
          list.push({ ch: e.key, born: t, stems: makeStems(seedBase.current + list.length * 977, 2, 0.05) });
        }
      };
      window.addEventListener('keydown', onKey);

      return () => {
        cancelAnimationFrame(raf);
        window.removeEventListener('resize', resize);
        window.removeEventListener('keydown', onKey);
        cv.removeEventListener('click', onClick);
      };
    }

    // Poster preview: 1080 square, loops every POSTER.T seconds.
    cv.width = POSTER.size;
    cv.height = POSTER.size;
    cv.style.width = '';
    cv.style.height = '';
    const framePoster = () => {
      const t = (performance.now() / 1000) % POSTER.T;
      const W = POSTER.size;
      const hand =
        presetRef.current === 'breathe'
          ? ([W / 2 + Math.sin(t * 2) * 300, W / 2 - 220 + Math.cos(t * 2) * 90] as Vec)
          : null;
      paint(ctx as unknown as Drawable, measure, W, W, t, palRef.current, posterRef.current, { hand, placeholder: false });
      raf = requestAnimationFrame(framePoster);
    };
    raf = requestAnimationFrame(framePoster);
    return () => cancelAnimationFrame(raf);
  }, [mode]);

  // Keep the poster preview palette live (it reads palRef each frame).
  useEffect(() => {
    palRef.current = PALETTES[paletteIndex];
  }, [paletteIndex]);

  const toggleCamera = async () => {
    if (camOn) {
      stopTracking();
      setCamOn(false);
      return;
    }
    await startTracking();
    setCamError(tracking.error);
    setCamOn(tracking.enabled);
  };

  // Exports render the poster at a fixed moment (PNG, SVG) or frame by frame (video).
  const exportPng = async () => {
    const off = document.createElement('canvas');
    off.width = POSTER.size;
    off.height = POSTER.size;
    const c = off.getContext('2d')!;
    paint(c as unknown as Drawable, c, POSTER.size, POSTER.size, POSTER.T * 0.7, pal, posterLetters, {});
    off.toBlob((b) => b && download(b, 'letterbloom.png'), 'image/png');
    setStatus('Saved PNG.');
  };

  const exportSvg = () => {
    const m = document.createElement('canvas').getContext('2d')!;
    const rec = new SvgRecorder(POSTER.size, POSTER.size);
    paint(rec, m, POSTER.size, POSTER.size, POSTER.T * 0.7, pal, posterLetters, {});
    download(new Blob([rec.toString()], { type: 'image/svg+xml' }), 'letterbloom.svg');
    setStatus('Saved SVG.');
  };

  const exportVideo = async () => {
    if (typeof MediaRecorder === 'undefined') {
      setStatus('This browser cannot record video.');
      return;
    }
    const mime = MediaRecorder.isTypeSupported('video/mp4;codecs=avc1')
      ? 'video/mp4;codecs=avc1'
      : MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
        ? 'video/webm;codecs=vp9'
        : 'video/webm';
    const ext = mime.startsWith('video/mp4') ? 'mp4' : 'webm';
    const off = document.createElement('canvas');
    off.width = POSTER.size;
    off.height = POSTER.size;
    const c = off.getContext('2d')!;
    const stream = off.captureStream(30);
    const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 14_000_000 });
    const chunks: Blob[] = [];
    rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    const done = new Promise<void>((res) => (rec.onstop = () => res()));
    rec.start();
    const frames = Math.round(POSTER.T * 30);
    for (let i = 0; i < frames; i++) {
      const t = i / 30;
      const hand = presetRef.current === 'breathe' ? ([POSTER.size / 2 + Math.sin(t * 2) * 300, POSTER.size / 2 - 220 + Math.cos(t * 2) * 90] as Vec) : null;
      paint(c as unknown as Drawable, c, POSTER.size, POSTER.size, t, pal, posterLetters, { hand });
      if (i % 15 === 0) setStatus(`Recording… ${Math.round((i / frames) * 100)}%`);
      await sleep(1000 / 30);
    }
    rec.stop();
    await done;
    download(new Blob(chunks, { type: mime }), `letterbloom.${ext}`);
    setStatus(`Saved ${ext.toUpperCase()}.`);
  };

  return (
    <div className="letterbloom" style={{ background: mode === 'poster' ? '#111110' : pal.bg, color: pal.type }}>
      <canvas ref={canvas} className={mode === 'poster' ? 'poster-canvas' : ''} aria-label="Letterbloom garden" />

      <div className="lb-top">
        <span>Letterbloom</span>
        <span className="lb-credit">created by Sharvesh</span>
        <button onClick={() => setMode(mode === 'type' ? 'poster' : 'type')} style={{ borderColor: pal.type, color: pal.type }}>
          {mode === 'type' ? 'Poster' : 'Back to garden'}
        </button>
        <button onClick={onExit} style={{ borderColor: pal.type, color: pal.type }}>Back to Explore</button>
      </div>

      {mode === 'poster' && (
        <div className="lb-poster-panel">
          <h2>Poster</h2>
          <label>
            Words
            <input value={posterText} maxLength={40} onChange={(e) => setPosterText(e.target.value)} aria-label="Poster words" />
          </label>
          <div className="lb-row">
            <button className={preset === 'grow' ? 'on' : ''} onClick={() => setPreset('grow')}>Grow</button>
            <button className={preset === 'breathe' ? 'on' : ''} onClick={() => setPreset('breathe')}>Breathe</button>
          </div>
          <div className="lb-row">
            <button onClick={exportPng}>PNG</button>
            <button onClick={exportSvg}>SVG</button>
            <button onClick={exportVideo}>Video loop</button>
          </div>
          {status && <p className="lb-note">{status}</p>}
          <p className="lb-note">1080 × 1080, {POSTER.T}-second loop. Video uses MP4 where the browser supports it, otherwise WebM.</p>
        </div>
      )}

      {mode === 'type' && (
        <>
          <div className="lb-palette" aria-label="Palette">
            {PALETTES.map((pp, i) => (
              <button
                key={pp.name}
                title={pp.name}
                aria-label={pp.name}
                onClick={() => setPaletteIndex(i)}
                className={i === paletteIndex ? 'on' : ''}
                style={{ background: pp.bg, outlineColor: pal.type }}
              >
                <span style={{ background: pp.flower }} />
              </button>
            ))}
          </div>
          <div className="lb-cam">
            <button onClick={toggleCamera} style={{ borderColor: pal.type, color: pal.type }}>
              {camOn ? 'Stop camera control' : 'Camera control (hand & face)'}
            </button>
            {camError && <span className="lb-err">{camError}</span>}
          </div>
          <p className="lb-hint">Type letters · Space adds a burst · Backspace removes a letter · Enter clears · Click to send a butterfly</p>
        </>
      )}

      {camOn && <TrackedModel className="tracked-lb" />}
    </div>
  );
}
