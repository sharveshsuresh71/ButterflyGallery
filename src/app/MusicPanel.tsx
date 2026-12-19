import { useEffect, useState } from 'react';
import { music, Levels } from '../audio/music';

export function MusicPanel() {
  const [playing, setPlaying] = useState(false);
  const [mic, setMic] = useState(false);
  const [file, setFile] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [levels, setLevels] = useState<Levels>({ bass: 0, mid: 0, treble: 0, volume: 0 });

  useEffect(() => {
    const id = setInterval(() => setLevels(music.levels()), 100);
    return () => clearInterval(id);
  }, []);

  const run = async (fn: () => Promise<void>) => {
    setError(null);
    try {
      await fn();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong.');
    }
  };

  const bar = (label: string, v: number) => (
    <div className="meter" key={label}>
      <span>{label}</span>
      <div className="track"><div className="fill" style={{ width: `${Math.min(100, v * 250)}%` }} /></div>
    </div>
  );

  return (
    <div className="hud panel music">
      <h2>Music</h2>
      <p className="note">The swarm reacts to the sound. Audio is analysed on this device only.</p>
      <label className="file">
        Choose an audio file
        <input
          type="file"
          accept="audio/*"
          onChange={(e) =>
            run(async () => {
              const f = e.target.files?.[0];
              if (!f) return;
              await music.loadFile(f);
              setFile(f.name);
              setPlaying(false);
              setMic(false);
            })
          }
        />
      </label>
      {file && <p className="note">Loaded: {file}</p>}
      <div className="row">
        <button
          disabled={!music.hasFile}
          onClick={() =>
            run(async () => {
              if (playing) {
                music.pause();
                setPlaying(false);
              } else {
                await music.play();
                setPlaying(true);
              }
            })
          }
        >
          {playing ? 'Pause' : 'Play'}
        </button>
        <button
          className={mic ? 'on' : ''}
          onClick={() =>
            run(async () => {
              if (mic) {
                music.stopMic();
                setMic(false);
              } else {
                await music.useMicrophone();
                setMic(true);
                setPlaying(false);
              }
            })
          }
        >
          {mic ? 'Stop microphone' : 'Use microphone'}
        </button>
      </div>
      {error && <p className="note error">{error}</p>}
      <div className="meters">
        {bar('Bass', levels.bass)}
        {bar('Mid', levels.mid)}
        {bar('Treble', levels.treble)}
      </div>
    </div>
  );
}
