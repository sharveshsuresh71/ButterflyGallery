import { useEffect, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { player } from './playerState';

export const AVATAR_PRESETS = [
  { name: 'Explorer', shirt: '#3f6fa8', skin: '#c59b6d', hair: '#3b2a1a' },
  { name: 'Gardener', shirt: '#7a9a4a', skin: '#e0b48a', hair: '#1f1a14' },
  { name: 'Scholar', shirt: '#8a4fa8', skin: '#8d5a3b', hair: '#111111' },
];

export type AvatarChoice = { kind: 'builtin'; preset: number } | { kind: 'glb'; url: string; name: string };

/** Simple built-in character with walking legs and swinging arms. */
function BuiltinAvatar({ preset }: { preset: number }) {
  const p = AVATAR_PRESETS[preset] ?? AVATAR_PRESETS[0];
  const legL = useRef<THREE.Group>(null);
  const legR = useRef<THREE.Group>(null);
  const armL = useRef<THREE.Group>(null);
  const armR = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const s = player.moving ? Math.sin(clock.elapsedTime * 8) : 0;
    legL.current?.rotation.set(s * 0.5, 0, 0);
    legR.current?.rotation.set(-s * 0.5, 0, 0);
    armL.current?.rotation.set(-s * 0.4, 0, 0);
    armR.current?.rotation.set(s * 0.4, 0, 0);
  });

  return (
    <group>
      <group ref={legL} position={[-0.12, 0.85, 0]}>
        <mesh position={[0, -0.4, 0]} castShadow>
          <cylinderGeometry args={[0.08, 0.07, 0.8, 8]} />
          <meshStandardMaterial color="#2e3a4a" />
        </mesh>
      </group>
      <group ref={legR} position={[0.12, 0.85, 0]}>
        <mesh position={[0, -0.4, 0]} castShadow>
          <cylinderGeometry args={[0.08, 0.07, 0.8, 8]} />
          <meshStandardMaterial color="#2e3a4a" />
        </mesh>
      </group>
      <mesh position={[0, 1.25, 0]} castShadow>
        <boxGeometry args={[0.5, 0.6, 0.28]} />
        <meshStandardMaterial color={p.shirt} />
      </mesh>
      <group ref={armL} position={[-0.32, 1.5, 0]}>
        <mesh position={[0, -0.3, 0]} castShadow>
          <cylinderGeometry args={[0.06, 0.06, 0.6, 8]} />
          <meshStandardMaterial color={p.shirt} />
        </mesh>
      </group>
      <group ref={armR} position={[0.32, 1.5, 0]}>
        <mesh position={[0, -0.3, 0]} castShadow>
          <cylinderGeometry args={[0.06, 0.06, 0.6, 8]} />
          <meshStandardMaterial color={p.shirt} />
        </mesh>
      </group>
      <mesh position={[0, 1.75, 0]} castShadow>
        <sphereGeometry args={[0.16, 16, 12]} />
        <meshStandardMaterial color={p.skin} />
      </mesh>
      <mesh position={[0, 1.84, -0.02]}>
        <sphereGeometry args={[0.17, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color={p.hair} />
      </mesh>
    </group>
  );
}

/** A user-uploaded GLB. Plays a walk clip when moving and an idle clip otherwise, if the file has them. */
function GlbAvatar({ url }: { url: string }) {
  const [root, setRoot] = useState<THREE.Group | null>(null);
  const mixer = useRef<THREE.AnimationMixer | null>(null);
  const actions = useRef<{ walk?: THREE.AnimationAction; idle?: THREE.AnimationAction }>({});

  useEffect(() => {
    let cancelled = false;
    new GLTFLoader().load(url, (gltf) => {
      if (cancelled) return;
      const m = new THREE.AnimationMixer(gltf.scene);
      mixer.current = m;
      const walk = gltf.animations.find((a) => /walk|run/i.test(a.name));
      const idle = gltf.animations.find((a) => /idle|stand/i.test(a.name)) ?? gltf.animations[0];
      if (walk) actions.current.walk = m.clipAction(walk);
      if (idle) {
        actions.current.idle = m.clipAction(idle);
        actions.current.idle.play();
      }
      setRoot(gltf.scene);
    });
    return () => {
      cancelled = true;
      mixer.current?.stopAllAction();
    };
  }, [url]);

  useFrame((_, dt) => {
    mixer.current?.update(dt);
    const a = actions.current;
    if (player.moving && a.walk && !a.walk.isRunning()) {
      a.idle?.fadeOut(0.2);
      a.walk.reset().fadeIn(0.2).play();
    } else if (!player.moving && a.idle && !a.idle.isRunning()) {
      a.walk?.fadeOut(0.2);
      a.idle.reset().fadeIn(0.2).play();
    }
  });

  return root ? <primitive object={root} /> : null;
}

/** Places the chosen avatar at the player's position. Visible in third person only. */
export function Avatar({ avatar, visible }: { avatar: AvatarChoice; visible: boolean }) {
  const group = useRef<THREE.Group>(null);
  useFrame(() => {
    const g = group.current;
    if (!g) return;
    g.position.set(player.x, 0, player.z);
    g.rotation.y = player.yaw + Math.PI;
    g.visible = visible;
  });
  return (
    <group ref={group}>
      {avatar.kind === 'builtin' ? <BuiltinAvatar preset={avatar.preset} /> : <GlbAvatar url={avatar.url} />}
    </group>
  );
}
