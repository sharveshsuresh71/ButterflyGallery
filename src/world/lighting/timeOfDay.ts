import * as THREE from 'three';

export interface SkyState {
  sunDir: THREE.Vector3;
  sunIntensity: number;
  ambient: number;
  sky: THREE.Color;
  fog: THREE.Color;
}

const NIGHT = new THREE.Color('#0b1630');
const SUNSET = new THREE.Color('#f2a25c');
const DAY = new THREE.Color('#bfe3f5');

/**
 * t in [0, 1): 0 = midnight, 0.25 = sunrise, 0.5 = noon, 0.75 = sunset.
 * Returns the target sun, ambient and sky values for that time.
 */
export function skyStateAt(t: number): SkyState {
  const angle = 2 * Math.PI * (t - 0.25);
  const elevation = Math.sin(angle);
  const sunDir = new THREE.Vector3(Math.cos(angle), elevation, 0.35).normalize();
  const day = THREE.MathUtils.smoothstep(elevation, 0.05, 0.35);
  const twilight = THREE.MathUtils.smoothstep(elevation, -0.35, 0.05);

  const sky = NIGHT.clone().lerp(SUNSET, twilight).lerp(DAY, day);
  const fog = sky.clone().lerp(new THREE.Color('#dfe9f0'), 0.2 * day);

  return {
    sunDir,
    sunIntensity: Math.max(0, elevation) * 1.3,
    ambient: 0.15 + 0.6 * day,
    sky,
    fog,
  };
}

export function timeLabel(t: number) {
  if (t < 0.22 || t >= 0.82) return 'Night';
  if (t < 0.3) return 'Dawn';
  if (t < 0.7) return 'Day';
  return 'Dusk';
}
