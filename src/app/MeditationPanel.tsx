import { useEffect, useRef, useState } from 'react';
import { Ambience } from '../audio/ambience';
import { calm } from '../meditation/calm';

const CYCLE = 12; // seconds: 4 in, 4 hold, 4 out

function phaseLabel(elapsed: number) {
  const t = elapsed % CYCLE;
  if (t < 4) return 'Breathe in';
  if (t < 8) return 'Hold';
  return 'Breathe out';
}

/** Guided breathing, timer, butterfly observation and its own sound volume. Relaxation support only, no medical claims. */
export function MeditationPanel({ ambience, onExit }: { ambience: Ambience; onExit: () => void }) {
  const [minutes, setMinutes] = useState(5);
  const [running, setRunning] = useState(false);
  const [remaining, setRemaining] = useState(5 * 60);
  const [elapsed, setElapsed] = useState(0);
  const [done, setDone] = useState(false);
  const [observing, setObserving] = useState(false);
  const [sound, setSound] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const startedAt = useRef(0);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      const secs = (Date.now() - startedAt.current) / 1000;
      setElapsed(secs);
      const left = Math.max(0, minutes * 60 - secs);
      setRemaining(Math.ceil(left));
      if (left <= 0) {
        setRunning(false);
        setDone(true);
      }
    }, 200);
    return () => clearInterval(id);
  }, [running, minutes]);

  useEffect(() => {
    ambience.setMeditationVolume(sound ? volume : 0);
  }, [sound, volume, ambience]);

  // Leaving the panel always restores normal behaviour.
  useEffect(() => {
    return () => {
      calm.observe = false;
      ambience.setMeditationVolume(0);
    };
  }, [ambience]);

  const start = () => {
    setDone(false);
    setElapsed(0);
    setRemaining(minutes * 60);
    startedAt.current = Date.now();
    setRunning(true);
  };

  const mm = String(Math.floor(remaining / 60)).padStart(2, '0');
  const ss = String(remaining % 60).padStart(2, '0');
  const inhaling = running && elapsed % CYCLE < 4;
  const exhaling = running && elapsed % CYCLE >= 8;

  return (
    <div className="hud meditation">
      <h2>Meditation</h2>
      <p className="note">A calm pause for relaxation. This is not medical treatment.</p>
      <div className={`orb ${inhaling ? 'grow' : ''} ${exhaling ? 'shrink' : ''}`} aria-hidden="true" />
      <p className="phase" aria-live="polite">{running ? phaseLabel(elapsed) : done ? 'Session complete' : 'Ready'}</p>
      <p className="timer">{mm}:{ss}</p>
      <div className="row">
        {[5, 10, 15].map((m) => (
          <button
            key={m}
            className={minutes === m && !running ? 'on' : ''}
            disabled={running}
            onClick={() => {
              setMinutes(m);
              setRemaining(m * 60);
              setDone(false);
            }}
          >
            {m} min
          </button>
        ))}
      </div>
      <div className="row">
        {running ? (
          <button onClick={() => setRunning(false)}>Pause</button>
        ) : (
          <button onClick={start}>{done ? 'Start again' : 'Start'}</button>
        )}
        <button
          className={observing ? 'on' : ''}
          onClick={() => {
            calm.observe = !observing;
            setObserving(!observing);
          }}
        >
          {observing ? 'Stop observing' : 'Observe butterflies'}
        </button>
      </div>
      <div className="row">
        <button
          className={sound ? 'on' : ''}
          onClick={async () => {
            if (!sound) await ambience.start();
            setSound(!sound);
          }}
        >
          {sound ? 'Meditation sound on' : 'Meditation sound off'}
        </button>
      </div>
      <label className="vol">
        Meditation volume
        <input type="range" min={0} max={1} step={0.05} value={volume} onChange={(e) => setVolume(Number(e.target.value))} aria-label="Meditation volume" />
      </label>
      <div className="row">
        <button onClick={onExit}>Exit meditation</button>
      </div>
      <p className="note">Observe mode turns the camera slowly and keeps the swarm calm.</p>
    </div>
  );
}
