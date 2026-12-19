import { Suspense, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { GardenScene } from '../world/scenes/GardenScene';
import { CameraRig } from '../controls/CameraRig';
import { Navigation } from './Navigation';
import { CameraMode, Section, Weather } from './types';
import { Ambience } from '../audio/ambience';
import { perf, PerfProbe } from './perf';
import { timeLabel } from '../world/lighting/timeOfDay';
import { Species } from '../butterflies/species/data';
import { SpeciesCard } from './SpeciesCard';
import { Discover } from './Discover';
import { CreatePanel } from './CreatePanel';
import { MusicPanel } from './MusicPanel';
import { MeditationPanel } from './MeditationPanel';
import { TouchControls } from '../controls/TouchControls';
import { AvatarPanel } from './AvatarPanel';
import { AuthBar } from '../auth/AuthBar';
import { AUTH_ENABLED } from '../auth/clerkKey';
import { Splash } from './Splash';
import { Letterbloom } from '../letterbloom/Letterbloom';
import { TrackedModel } from '../tracking/TrackedModel';
import { startTracking, stopTracking, tracking } from '../tracking/tracker';
import { Avatar, AvatarChoice } from '../avatar/Avatars';
import { isTouchDevice } from '../controls/input';

/** Calls onReady after the first rendered frame. */
function SceneReady({ onReady }: { onReady: () => void }) {
  useFrame(() => onReady());
  return null;
}

export function App() {
  const [mode, setMode] = useState<CameraMode>('first');
  const [section, setSection] = useState<Section>('explore');
  const [locked, setLocked] = useState(false);
  const [t, setT] = useState(0.55);
  const [weather, setWeather] = useState<Weather>('clear');
  const [soundOn, setSoundOn] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [showFps, setShowFps] = useState(false);
  const [fpsText, setFpsText] = useState('--');
  const [selected, setSelected] = useState<Species | null>(null);
  const [sceneReady, setSceneReady] = useState(false);
  const [camOn, setCamOn] = useState(false);
  const [camError, setCamError] = useState<string | null>(null);
  const [formation, setFormation] = useState<Float32Array | null>(null);
  const [avatar, setAvatar] = useState<AvatarChoice>({ kind: 'builtin', preset: 0 });

  const ambience = useRef<Ambience | null>(null);
  if (!ambience.current) ambience.current = new Ambience();

  useEffect(() => {
    const a = ambience.current!;
    a.setVolume(soundOn ? volume : 0);
    a.setRain(soundOn && weather === 'rain' ? 1 : 0);
  }, [soundOn, volume, weather]);

  useEffect(() => {
    if (!showFps) return;
    const id = setInterval(() => setFpsText(perf.fps.toFixed(0)), 500);
    return () => clearInterval(id);
  }, [showFps]);

  const toggleSound = async () => {
    if (!soundOn) await ambience.current!.start();
    setSoundOn(!soundOn);
  };

  return (
    <div className="app">
      <Splash ready={sceneReady} />
      <Canvas
        shadows
        camera={{ fov: 60, near: 0.1, far: 300, position: [0, 1.6, 8] }}
        gl={{ antialias: true }}
      >
        <Suspense fallback={null}>
          <GardenScene t={t} weather={weather} formation={formation} onSelectSpecies={(sp) => { setSelected(sp); setSection('discover'); }} />
        </Suspense>
        <CameraRig mode={mode} onLockChange={setLocked} />
        <Avatar avatar={avatar} visible={mode === 'third'} />
        <PerfProbe />
        <SceneReady onReady={() => setSceneReady(true)} />
      </Canvas>

      <header className="hud top">
        <h1>Butterfly World</h1>
        <Navigation current={section} onSelect={setSection} />
      </header>

      {section === 'discover' && <Discover onPick={setSelected} />}

      {section === 'create' && <CreatePanel onFormation={setFormation} />}

      {section === 'music' && <MusicPanel />}

      {section === 'letterbloom' && <Letterbloom onExit={() => setSection('explore')} />}

      {camOn && section === 'explore' && <TrackedModel className="tracked-explore" />}

      {section === 'avatar' && <AvatarPanel avatar={avatar} onChange={setAvatar} />}

      {section === 'meditation' && <MeditationPanel ambience={ambience.current!} onExit={() => setSection('explore')} />}

      {section === 'explore' && isTouchDevice() && <TouchControls />}

      {selected && <SpeciesCard species={selected} onClose={() => setSelected(null)} />}

      {section === 'explore' && (
        <>
          <div className="hud bottom-left panel">
            <button
              className={camOn ? 'on' : ''}
              onClick={async () => {
                if (camOn) {
                  stopTracking();
                  setCamOn(false);
                } else {
                  await startTracking();
                  setCamError(tracking.error);
                  setCamOn(tracking.enabled);
                }
              }}
            >
              {camOn ? 'Stop camera control' : 'Camera control'}
            </button>
            {camError && <span className="note error">{camError}</span>}
            <button onClick={() => setMode(mode === 'first' ? 'third' : 'first')}>
              {mode === 'first' ? 'Third person' : 'First person'}
            </button>
            <label>
              Time: {timeLabel(t)}
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={t}
                onChange={(e) => setT(Number(e.target.value))}
                aria-label="Time of day"
              />
            </label>
            <div className="row">
              <button className={weather === 'clear' ? 'on' : ''} onClick={() => setWeather('clear')}>
                Clear
              </button>
              <button className={weather === 'rain' ? 'on' : ''} onClick={() => setWeather('rain')}>
                Rain
              </button>
            </div>
          </div>

          <div className="hud bottom-right panel">
            <button className={soundOn ? 'on' : ''} onClick={toggleSound}>
              {soundOn ? 'Sound on' : 'Sound off'}
            </button>
            <label>
              Volume
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={volume}
                onChange={(e) => setVolume(Number(e.target.value))}
                aria-label="Ambience volume"
              />
            </label>
            <div className="row">
              <button className={showFps ? 'on' : ''} onClick={() => setShowFps(!showFps)}>
                {showFps ? `FPS ${fpsText}` : 'Show FPS'}
              </button>
            </div>
          </div>

          {!locked && (
            <div className="hud center">
              <p>Click the scene to look around.</p>
              <p>W A S D or arrow keys to move. Esc to release the mouse.</p>
            </div>
          )}
        </>
      )}

      {AUTH_ENABLED && (
        <AuthBar t={t} weather={weather} onLoad={(g) => { setT(g.t); setWeather(g.weather); }} />
      )}

      <footer className="credit">Created by Sharvesh from Sharkwebs</footer>
    </div>
  );
}
