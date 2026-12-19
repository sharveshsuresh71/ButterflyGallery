import { useEffect, useMemo, useRef } from 'react';
import { groundTexture } from './textures';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { POND, CLIFF, CLIFF_TOP, placeFlowers, placeTrees } from '../layout';
import { mulberry32 } from '../random';

/** The Phase 2 garden: ground, grass, flowers, trees, pond and waterfall. */
export function Garden() {
  return (
    <>
      <Ground />
      <Pond />
      <Waterfall />
      <Grass />
      <Flowers />
      <Trees />
    </>
  );
}

function Ground() {
  const map = useMemo(() => groundTexture(), []);
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <circleGeometry args={[90, 64]} />
      <meshStandardMaterial color="#ffffff" map={map} roughness={1} />
    </mesh>
  );
}

function Pond() {
  const rocks = useMemo(
    () =>
      Array.from({ length: 22 }, (_, i) => {
        const a = (i / 22) * Math.PI * 2;
        const r = POND.r + 0.1 + (i % 3) * 0.08;
        return { x: POND.x + Math.cos(a) * r, z: POND.z + Math.sin(a) * r, s: 0.7 + (i % 4) * 0.12 };
      }),
    [],
  );
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[POND.x, 0.03, POND.z]} receiveShadow>
        <circleGeometry args={[POND.r, 48]} />
        <meshPhysicalMaterial color="#2e7fa8" transparent opacity={0.82} roughness={0.08} metalness={0.1} />
      </mesh>
      {rocks.map((r, i) => (
        <mesh key={i} position={[r.x, 0.15, r.z]} scale={r.s} castShadow>
          <dodecahedronGeometry args={[0.3, 0]} />
          <meshStandardMaterial color="#8c8577" flatShading roughness={0.95} />
        </mesh>
      ))}
    </>
  );
}

function Waterfall() {
  const drops = useRef<THREE.InstancedMesh>(null);
  const count = 90;
  const seeds = useMemo(() => {
    const r = mulberry32(5);
    return Array.from({ length: count }, () => ({
      x: CLIFF.x - 2 + r() * 4,
      phase: r(),
      speed: 0.8 + r() * 0.6,
    }));
  }, []);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame(({ clock }) => {
    const m = drops.current;
    if (!m) return;
    for (let i = 0; i < count; i++) {
      const s = seeds[i];
      const p = (clock.elapsedTime * s.speed * 0.5 + s.phase) % 1;
      dummy.position.set(s.x, CLIFF_TOP * (1 - p) + 0.2, CLIFF.z + 1.8);
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  });

  return (
    <>
      <mesh position={[CLIFF.x, CLIFF_TOP / 2, CLIFF.z]} castShadow receiveShadow>
        <boxGeometry args={[7, CLIFF_TOP, 2.5]} />
        <meshStandardMaterial color="#7a7468" roughness={0.9} flatShading />
      </mesh>
      <mesh position={[CLIFF.x - 0.5, CLIFF_TOP + 0.15, CLIFF.z - 0.2]}>
        <boxGeometry args={[5.5, 0.3, 2.1]} />
        <meshStandardMaterial color="#8c8577" flatShading />
      </mesh>
      {[[-2.6, 0.5, -10.2], [2.4, 1.2, -10.8], [-0.4, 3.1, -10.6]].map(([x, y, z], i) => (
        <mesh key={i} position={[CLIFF.x + x, y, z]} castShadow>
          <dodecahedronGeometry args={[0.6, 0]} />
          <meshStandardMaterial color="#6e685c" flatShading />
        </mesh>
      ))}
      <instancedMesh ref={drops} args={[undefined, undefined, count]}>
        <sphereGeometry args={[0.1, 6, 4]} />
        <meshStandardMaterial color="#d7f0ff" transparent opacity={0.75} />
      </instancedMesh>
    </>
  );
}

function Grass() {
  const ref = useRef<THREE.InstancedMesh>(null);
  const count = 6000;
  useEffect(() => {
    const m = ref.current;
    if (!m) return;
    const rnd = mulberry32(7);
    const d = new THREE.Object3D();
    const c = new THREE.Color();
    for (let i = 0; i < count; i++) {
      const r = Math.sqrt(rnd()) * 40;
      const a = rnd() * Math.PI * 2;
      d.position.set(Math.cos(a) * r, 0.3, Math.sin(a) * r);
      d.rotation.set(0, rnd() * Math.PI, (rnd() - 0.5) * 0.3);
      const s = 0.6 + rnd() * 0.8;
      d.scale.set(s, s, s);
      d.updateMatrix();
      m.setMatrixAt(i, d.matrix);
      m.setColorAt(i, c.setHSL(0.25 + rnd() * 0.05, 0.5, 0.25 + rnd() * 0.12));
    }
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, []);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]} receiveShadow>
      <coneGeometry args={[0.04, 0.6, 3]} />
      <meshStandardMaterial />
    </instancedMesh>
  );
}

function Flowers() {
  const heads = useRef<THREE.InstancedMesh>(null);
  const stems = useRef<THREE.InstancedMesh>(null);
  const spots = useMemo(() => placeFlowers(420), []);
  const palette = useMemo(() => Array.from(new Set(spots.map((s) => s.color))), [spots]);

  useEffect(() => {
    const h = heads.current;
    const s = stems.current;
    if (!h || !s) return;
    const d = new THREE.Object3D();
    const c = new THREE.Color();
    spots.forEach((p, i) => {
      d.position.set(p.x, 0.35, p.z);
      d.updateMatrix();
      s.setMatrixAt(i, d.matrix);
      d.position.set(p.x, 0.72, p.z);
      d.updateMatrix();
      h.setMatrixAt(i, d.matrix);
      h.setColorAt(i, c.set(p.color));
    });
    s.instanceMatrix.needsUpdate = true;
    h.instanceMatrix.needsUpdate = true;
    if (h.instanceColor) h.instanceColor.needsUpdate = true;
  }, [spots, palette]);

  return (
    <>
      <instancedMesh ref={stems} args={[undefined, undefined, spots.length]}>
        <cylinderGeometry args={[0.02, 0.02, 0.7, 4]} />
        <meshStandardMaterial color="#2f5d25" />
      </instancedMesh>
      <instancedMesh ref={heads} args={[undefined, undefined, spots.length]} castShadow>
        <sphereGeometry args={[0.18, 8, 6]} />
        <meshStandardMaterial />
      </instancedMesh>
    </>
  );
}

function Trees() {
  const trees = useMemo(() => placeTrees(16), []);
  return (
    <>
      {trees.map((t, i) => (
        <Tree key={i} x={t.x} z={t.z} scale={t.scale} seed={t.seed} />
      ))}
    </>
  );
}

function Tree({ x, z, scale, seed }: { x: number; z: number; scale: number; seed: number }) {
  const group = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (group.current) group.current.rotation.z = Math.sin(clock.elapsedTime * 0.7 + seed) * 0.012;
  });
  const canopy: [number, number, number, number][] = [
    [0, 5, 0, 2.2],
    [1.2, 4.4, 0.6, 1.6],
    [-1, 4.6, -0.8, 1.7],
  ];
  return (
    <group ref={group} position={[x, 0, z]} scale={scale}>
      <mesh position={[0, 2, 0]} castShadow>
        <cylinderGeometry args={[0.25, 0.4, 4, 8]} />
        <meshStandardMaterial color="#6b4a2b" roughness={0.95} />
      </mesh>
      {canopy.map(([cx, cy, cz, r], i) => (
        <mesh key={i} position={[cx, cy, cz]} castShadow>
          <icosahedronGeometry args={[r, 1]} />
          <meshStandardMaterial color={i % 2 ? '#3f8a3a' : '#4d9a43'} flatShading roughness={0.9} />
        </mesh>
      ))}
    </group>
  );
}
