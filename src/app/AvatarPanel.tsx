import { useState } from 'react';
import { AVATAR_PRESETS, AvatarChoice } from '../avatar/Avatars';
import { validateAvatarFile } from '../avatar/validateAvatar';

export function AvatarPanel({
  avatar,
  onChange,
}: {
  avatar: AvatarChoice;
  onChange: (a: AvatarChoice) => void;
}) {
  const [consent, setConsent] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const upload = async () => {
    if (!file) return;
    setBusy(true);
    setStatus('Checking the file…');
    const result = await validateAvatarFile(file);
    setBusy(false);
    if (!result.ok) {
      setStatus(result.error);
      return;
    }
    if (avatar.kind === 'glb') URL.revokeObjectURL(avatar.url);
    onChange({ kind: 'glb', url: result.url, name: file.name });
    setStatus(`Using ${file.name}`);
    setFile(null);
  };

  return (
    <div className="hud panel avatar">
      <h2>Avatar</h2>
      <p className="note">Use third-person view (Explore) to see your avatar. Walk with W A S D or the joystick.</p>
      <h3>Built-in characters</h3>
      <div className="row wrap">
        {AVATAR_PRESETS.map((p, i) => (
          <button
            key={p.name}
            className={avatar.kind === 'builtin' && avatar.preset === i ? 'on' : ''}
            onClick={() => {
              if (avatar.kind === 'glb') URL.revokeObjectURL(avatar.url);
              onChange({ kind: 'builtin', preset: i });
              setStatus(null);
            }}
          >
            {p.name}
          </button>
        ))}
      </div>

      <h3>Upload a 3D model</h3>
      <label className="file">
        <input
          type="file"
          accept=".glb,.gltf"
          onChange={(e) => {
            setFile(e.target.files?.[0] ?? null);
            setStatus(null);
          }}
        />
      </label>
      <label className="consent">
        <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
        I made this model or have permission to use it.
      </label>
      <div className="row">
        <button disabled={!file || !consent || busy} onClick={upload}>Use this model</button>
        {avatar.kind === 'glb' && (
          <button
            onClick={() => {
              URL.revokeObjectURL(avatar.url);
              onChange({ kind: 'builtin', preset: 0 });
              setStatus('Uploaded model removed.');
            }}
          >
            Remove model
          </button>
        )}
      </div>
      {status && <p className="note">{status}</p>}

      <h3>Photo avatar</h3>
      <p className="note">Not available yet. It needs a third-party service and a consent step.</p>
    </div>
  );
}
