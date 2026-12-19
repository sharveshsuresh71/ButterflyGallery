import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { mulberry32 } from '../random';

const COUNT = 1200;
const BOX = 25;

/** Rain streaks that follow the camera. `level` eases between 0 (clear) and 1 (rain). */
export function Rain({ level }: { level: number }) {
  const { camera } = useThree();
  const ref = useRef<THREE.InstancedMesh>(null);
  const smooth = useRef(0);
  const seeds = useMemo(() => {
    const r = mulberry32(99);
    return Array.from({ length: COUNT }, () => ({
      x: (r() - 0.5) * BOX * 2,
      z: (r() - 0.5) * BOX * 2,
      y: r() * BOX,
      s: 0.8 + r() * 0.6,
    }));
  }, []);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame((state, dt) => {
    const m = ref.current;
    if (!m) return;
    smooth.current += (level - smooth.current) * Math.min(1, dt * 2);
    m.visible = smooth.current > 0.02;
    (m.material as THREE.MeshBasicMaterial).opacity = smooth.current * 0.45;
    if (!m.visible) return;

    const time = state.clock.elapsedTime;
    const cx = camera.position.x;
    const cz = camera.position.z;
    for (let i = 0; i < COUNT; i++) {
      const p = seeds[i];
      const y = (((p.y - time * 12 * p.s) % BOX) + BOX) % BOX;
      dummy.position.set(cx + p.x, y, cz + p.z);
      dummy.scale.set(0.02, 0.6, 0.02);
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, COUNT]} frustumCulled={false}>
      <boxGeometry args={[1, 1, 1]} />
      <meshBasicMaterial color="#cfe6ff" transparent depthWrite={false} />
    </instancedMesh>
  );
}
