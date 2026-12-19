import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { skyStateAt, SkyState } from './timeOfDay';
import type { Weather } from '../../app/types';

const RAIN_GREY = new THREE.Color('#8e9aa6');

/** Sun, ambient light, sky and fog. Changes ease toward the target over time. */
export function Lighting({ t, weather }: { t: number; weather: Weather }) {
  const { scene } = useThree();
  const sun = useRef<THREE.DirectionalLight>(null);
  const hemi = useRef<THREE.HemisphereLight>(null);
  const target = useMemo(() => skyStateAt(t), [t]);
  const current = useRef<SkyState | null>(null);
  const rain = useRef(0);

  useFrame((_, dt) => {
    if (!current.current) current.current = skyStateAt(t);
    const c = current.current;
    const k = 1 - Math.exp(-dt * 1.5);
    c.sunDir.lerp(target.sunDir, k);
    c.sunIntensity += (target.sunIntensity - c.sunIntensity) * k;
    c.ambient += (target.ambient - c.ambient) * k;
    c.sky.lerp(target.sky, k);
    c.fog.lerp(target.fog, k);

    rain.current += ((weather === 'rain' ? 1 : 0) - rain.current) * Math.min(1, dt * 1.2);
    const dim = 1 - 0.45 * rain.current;

    if (sun.current) {
      sun.current.position.copy(c.sunDir).multiplyScalar(60);
      sun.current.intensity = c.sunIntensity * dim;
    }
    if (hemi.current) hemi.current.intensity = c.ambient * dim;

    if (!(scene.background instanceof THREE.Color)) scene.background = new THREE.Color();
    (scene.background as THREE.Color).copy(c.sky).lerp(RAIN_GREY, rain.current * 0.35);

    if (!(scene.fog instanceof THREE.Fog)) scene.fog = new THREE.Fog(c.fog, 45, 170);
    const fog = scene.fog as THREE.Fog;
    fog.color.copy(c.fog).lerp(RAIN_GREY, rain.current * 0.35);
  });

  return (
    <>
      <hemisphereLight ref={hemi} args={['#ffffff', '#4a6b2a', 0.5]} />
      <directionalLight
        ref={sun}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-35}
        shadow-camera-right={35}
        shadow-camera-top={35}
        shadow-camera-bottom={-35}
        shadow-camera-far={160}
      />
    </>
  );
}
