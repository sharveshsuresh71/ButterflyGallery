import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Flock, FLOCK_COUNT, STATE_PERCHED } from './flock';
import { music } from '../../audio/music';
import { calm } from '../../meditation/calm';

const PALETTE = ['#e07b1a', '#f2d33c', '#2d6fd6', '#d9775b', '#2a7fd1', '#f4f1e8'];

/** Wings: fan of triangles from the body, outline on each side, mirrored. */
function wingGeometry() {
  const left: [number, number][] = [
    [-0.02, 0.2],
    [-0.14, 0.27],
    [-0.25, 0.12],
    [-0.21, -0.12],
    [-0.09, -0.15],
    [-0.01, -0.04],
  ];
  const right = left.map(([x, z]) => [-x, z] as [number, number]);
  const positions: number[] = [];
  for (const side of [left, right]) {
    for (let k = 0; k < side.length; k++) {
      const a = side[k];
      const b = side[(k + 1) % side.length];
      positions.push(0, 0, 0.02, a[0], 0, a[1], b[0], 0, b[1]);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  g.computeVertexNormals();
  return g;
}

/** Natural swarm flight. `formation` makes it spell words or shapes. Music changes the energy. */
export function Swarm({ formation }: { formation: Float32Array | null }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const flock = useMemo(() => new Flock(FLOCK_COUNT), []);
  const geometry = useMemo(() => wingGeometry(), []);
  const material = useMemo(
    () => new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.6, metalness: 0, emissive: '#2a2a2a' }),
    [],
  );
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const color = useMemo(() => new THREE.Color(), []);

  useLayoutEffect(() => {
    const m = mesh.current;
    if (!m) return;
    for (let i = 0; i < FLOCK_COUNT; i++) m.setColorAt(i, color.set(PALETTE[i % PALETTE.length]));
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, [color]);

  useEffect(() => {
    flock.setTargets(formation);
  }, [formation, flock]);

  useFrame(({ clock }, delta) => {
    const m = mesh.current;
    if (!m) return;
    const time = clock.elapsedTime;
    const lv = music.levels();
    const target = calm.observe ? 0 : lv.bass * 0.6 + lv.volume * 0.4;
    flock.energy += (target - flock.energy) * 0.15;
    flock.update(delta, time);
    for (let i = 0; i < FLOCK_COUNT; i++) {
      const ix = i * 3;
      const x = flock.pos[ix];
      const y = flock.pos[ix + 1];
      const z = flock.pos[ix + 2];
      dummy.position.set(x, y, z);
      dummy.lookAt(x + flock.vel[ix], y + flock.vel[ix + 1], z + flock.vel[ix + 2]);
      // Perched butterflies slowly open and close their wings; flying ones flutter quickly.
      const perched = flock.state[i] === STATE_PERCHED;
      const flap = perched
        ? 0.3 + 0.1 * Math.sin(time * 1.5 + flock.phase[i])
        : 0.55 + 0.45 * Math.sin(time * (14 + flock.energy * 6) + flock.phase[i]);
      dummy.scale.set(1.6, flap * 1.6, 1.6);
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  });

  return <instancedMesh ref={mesh} args={[geometry, material, FLOCK_COUNT]} castShadow>{null}</instancedMesh>;
}
