import * as THREE from 'three';
import { mulberry32 } from '../random';

/** Procedural grass-and-soil texture drawn on a canvas. No image files are downloaded. */
export function groundTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const r = mulberry32(17);
  ctx.fillStyle = '#5f8f3a';
  ctx.fillRect(0, 0, size, size);
  // Soft patches of lighter and darker grass.
  for (let i = 0; i < 260; i++) {
    const x = r() * size;
    const y = r() * size;
    const rad = 10 + r() * 40;
    const light = r() > 0.5;
    ctx.fillStyle = light ? 'rgba(150,190,80,0.18)' : 'rgba(40,80,30,0.18)';
    ctx.beginPath();
    ctx.arc(x, y, rad, 0, Math.PI * 2);
    ctx.fill();
  }
  // Blade strokes.
  for (let i = 0; i < 2600; i++) {
    const x = r() * size;
    const y = r() * size;
    ctx.strokeStyle = `hsla(${95 + r() * 25}, 45%, ${28 + r() * 22}%, 0.55)`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (r() - 0.5) * 4, y - 4 - r() * 6);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(14, 14);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
