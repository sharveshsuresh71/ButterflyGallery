import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { CameraMode } from '../app/types';
import { touchInput } from './input';
import { player } from '../avatar/playerState';
import { calm } from '../meditation/calm';
import { tracking } from '../tracking/tracker';

const SPEED = 4; // units per second
const EYE_HEIGHT = 1.6;
const THIRD_DISTANCE = 4.5;
const BOUND = 60;

interface Props {
  mode: CameraMode;
  onLockChange: (locked: boolean) => void;
}

/**
 * Unified camera controller for first and third person.
 * Mouse look uses pointer lock; keyboard movement is WASD or arrow keys.
 * Touch input is added in a later phase with the unified input manager.
 */
export function CameraRig({ mode, onLockChange }: Props) {
  const { camera, gl } = useThree();
  const keys = useRef<Record<string, boolean>>({});
  const yaw = useRef(0);
  const pitch = useRef(-0.15);
  const position = useRef(new THREE.Vector3(0, 0, 8));

  useEffect(() => {
    const canvas = gl.domElement;

    const onKeyDown = (e: KeyboardEvent) => {
      keys.current[e.code] = true;
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keys.current[e.code] = false;
    };
    const onMouseMove = (e: MouseEvent) => {
      if (document.pointerLockElement !== canvas) return;
      yaw.current -= e.movementX * 0.002;
      pitch.current = THREE.MathUtils.clamp(pitch.current - e.movementY * 0.002, -1.2, 1.2);
    };
    const onClick = () => {
      if (document.pointerLockElement !== canvas) canvas.requestPointerLock();
    };
    const onLockChangeEvent = () => onLockChange(document.pointerLockElement === canvas);

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('mousemove', onMouseMove);
    canvas.addEventListener('click', onClick);
    document.addEventListener('pointerlockchange', onLockChangeEvent);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('mousemove', onMouseMove);
      canvas.removeEventListener('click', onClick);
      document.removeEventListener('pointerlockchange', onLockChangeEvent);
    };
  }, [gl, onLockChange]);

  useFrame((_, delta) => {
    const k = keys.current;
    const keyForward = (k.KeyW || k.ArrowUp ? 1 : 0) - (k.KeyS || k.ArrowDown ? 1 : 0);
    const keyStrafe = (k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0);
    const live = calm.observe ? 0 : 1;
    const forwardAxis = live * THREE.MathUtils.clamp(keyForward + touchInput.fwd, -1, 1);
    const strafeAxis = live * THREE.MathUtils.clamp(keyStrafe + touchInput.strafe, -1, 1);

    if (touchInput.lookX !== 0 || touchInput.lookY !== 0) {
      yaw.current -= touchInput.lookX * 0.005;
      pitch.current = THREE.MathUtils.clamp(pitch.current - touchInput.lookY * 0.005, -1.2, 1.2);
      touchInput.lookX = 0;
      touchInput.lookY = 0;
    }

    const forward = new THREE.Vector3(-Math.sin(yaw.current), 0, -Math.cos(yaw.current));
    const right = new THREE.Vector3(Math.cos(yaw.current), 0, -Math.sin(yaw.current));
    const move = new THREE.Vector3()
      .addScaledVector(forward, forwardAxis)
      .addScaledVector(right, strafeAxis);

    if (move.lengthSq() > 0) {
      move.normalize().multiplyScalar(SPEED * delta);
      position.current.add(move);
      position.current.x = THREE.MathUtils.clamp(position.current.x, -BOUND, BOUND);
      position.current.z = THREE.MathUtils.clamp(position.current.z, -BOUND, BOUND);
    }

    if (calm.observe) yaw.current += delta * 0.05;

    player.x = position.current.x;
    player.z = position.current.z;
    player.yaw = yaw.current;
    player.moving = move.lengthSq() > 0;

    if (mode === 'first') {
      camera.position.set(position.current.x, position.current.y + EYE_HEIGHT, position.current.z);
      const headYaw = tracking.head.present ? tracking.head.x * 0.25 : 0;
      const headPitch = tracking.head.present ? tracking.head.y * 0.15 : 0;
      camera.rotation.set(pitch.current + headPitch, yaw.current + headYaw, 0, 'YXZ');
    } else {
      const target = new THREE.Vector3(position.current.x, position.current.y + 1.2, position.current.z);
      const offset = forward.clone().multiplyScalar(-THIRD_DISTANCE);
      camera.position.copy(target).add(offset);
      camera.position.y += 1.5 + pitch.current * 2;
      camera.lookAt(target);
    }
  });

  return null;
}
