import { useEffect, useState } from 'react';

/** Opening credit screen. Shown while the garden loads, then fades out. */
export function Splash({ ready }: { ready: boolean }) {
  const [hidden, setHidden] = useState(false);
  const [minTimeDone, setMinTimeDone] = useState(false);

  useEffect(() => {
    const id = setTimeout(() => setMinTimeDone(true), 1500);
    return () => clearTimeout(id);
  }, []);

  useEffect(() => {
    if (!(ready && minTimeDone)) return;
    const id = setTimeout(() => setHidden(true), 600);
    return () => clearTimeout(id);
  }, [ready, minTimeDone]);

  if (hidden) return null;
  const fading = ready && minTimeDone;

  return (
    <div className={`splash ${fading ? 'fade' : ''}`} role="status" aria-live="polite">
      <h1>Butterfly World</h1>
      <p>Loading the garden…</p>
      <p className="credit-line">Created by Sharvesh from Sharkwebs</p>
    </div>
  );
}
