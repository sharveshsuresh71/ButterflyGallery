import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { Species } from '../species/data';

/**
 * Procedural placeholder butterfly, not a verified species model.
 * Click it to open the species card for `species`.
 */
export function Butterfly({
  position,
  species,
  seed,
  onSelect,
}: {
  position: [number, number, number];
  species: Species;
  seed: number;
  onSelect: (s: Species) => void;
}) {
  const body = useRef<THREE.Group>(null);
  const left = useRef<THREE.Group>(null);
  const right = useRef<THREE.Group>(null);
  const wingMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: species.colorHex, side: THREE.DoubleSide, roughness: 0.6 }),
    [species.colorHex],
  );

  useFrame(({ clock }) => {
    const t = clock.elapsedTime + seed;
    const flap = Math.sin(t * 10) * 0.7;
    if (left.current) left.current.rotation.z = flap;
    if (right.current) right.current.rotation.z = -flap;
    if (body.current) body.current.position.y = position[1] + Math.sin(t * 1.2) * 0.06;
  });

  return (
    <group
      ref={body}
      position={position}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(species);
      }}
      onPointerOver={() => (document.body.style.cursor = 'pointer')}
      onPointerOut={() => (document.body.style.cursor = '')}
    >
      <mesh>
        <boxGeometry args={[0.03, 0.03, 0.2]} />
        <meshStandardMaterial color="#222" />
      </mesh>
      <group ref={left}>
        <mesh position={[-0.1, 0, 0]} material={wingMat}>
          <planeGeometry args={[0.2, 0.16]} />
        </mesh>
      </group>
      <group ref={right}>
        <mesh position={[0.1, 0, 0]} material={wingMat}>
          <planeGeometry args={[0.2, 0.16]} />
        </mesh>
      </group>
    </group>
  );
}
