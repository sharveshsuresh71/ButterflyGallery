import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';

/** Frames per second, measured in the browser and refreshed about once a second. */
export const perf = { fps: 0 };

export function PerfProbe() {
  const frames = useRef(0);
  const last = useRef(0);
  useFrame((state) => {
    frames.current++;
    const now = state.clock.elapsedTime;
    if (now - last.current >= 1) {
      perf.fps = frames.current / (now - last.current);
      frames.current = 0;
      last.current = now;
    }
  });
  return null;
}
