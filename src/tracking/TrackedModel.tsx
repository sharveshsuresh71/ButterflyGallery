import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Pt, tracking } from './tracker';

/** Hand bones as pairs of landmark indices (MediaPipe hand layout). */
const BONES: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [5, 6], [6, 7], [7, 8], [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16], [13, 17], [17, 18], [18, 19], [19, 20], [0, 17],
];

const toWorld = (p: Pt) => new THREE.Vector3((p.x - 0.5) * 1.8, -(p.y - 0.5) * 1.8, -p.z * 1.8);

function HandAndHead() {
  const hand = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const joints = useRef<(THREE.Mesh | null)[]>([]);
  const lineGeo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(BONES.length * 2 * 3), 3));
    return g;
  }, []);

  useFrame(() => {
    const pts = tracking.hand.points;
    const hasHand = tracking.hand.present && pts.length === 21;
    if (hand.current) hand.current.visible = hasHand;
    if (hasHand) {
      pts.forEach((p, i) => joints.current[i]?.position.copy(toWorld(p)));
      const arr = lineGeo.getAttribute('position') as THREE.BufferAttribute;
      BONES.forEach(([a, b], i) => {
        const A = toWorld(pts[a]);
        const B = toWorld(pts[b]);
        arr.setXYZ(i * 2, A.x, A.y, A.z);
        arr.setXYZ(i * 2 + 1, B.x, B.y, B.z);
      });
      arr.needsUpdate = true;
    }
    if (head.current) {
      head.current.visible = tracking.head.present;
      head.current.rotation.set(-tracking.head.y * 1.2, tracking.head.x * 1.2, 0);
    }
  });

  return (
    <>
      <group ref={hand} position={[-0.6, 0, 0]} scale={0.8}>
        {Array.from({ length: 21 }, (_, i) => (
          <mesh key={i} ref={(m) => { joints.current[i] = m; }}>
            <sphereGeometry args={[0.04, 10, 8]} />
            <meshStandardMaterial color="#F4EFE6" />
          </mesh>
        ))}
        <lineSegments geometry={lineGeo}>
          <lineBasicMaterial color="#D9603A" />
        </lineSegments>
      </group>
      <group ref={head} position={[0.9, 0, 0]} scale={0.8}>
        <mesh>
          <sphereGeometry args={[0.5, 24, 18]} />
          <meshStandardMaterial color="#E7B99A" />
        </mesh>
        <mesh position={[-0.18, 0.1, 0.42]}>
          <sphereGeometry args={[0.06, 10, 8]} />
          <meshStandardMaterial color="#222" />
        </mesh>
        <mesh position={[0.18, 0.1, 0.42]}>
          <sphereGeometry args={[0.06, 10, 8]} />
          <meshStandardMaterial color="#222" />
        </mesh>
        <mesh position={[0, -0.02, 0.5]} rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.07, 0.18, 10]} />
          <meshStandardMaterial color="#D9A07E" />
        </mesh>
      </group>
    </>
  );
}

/** Small 3D view of the tracked hand (21 joints) and head (turns with your face). */
export function TrackedModel({ className = '' }: { className?: string }) {
  return (
    <div className={`tracked ${className}`} aria-label="Tracked hand and face model">
      <Canvas camera={{ position: [0, 0, 3.2], fov: 45 }}>
        <ambientLight intensity={0.9} />
        <directionalLight position={[2, 3, 4]} intensity={1} />
        <HandAndHead />
      </Canvas>
    </div>
  );
}
