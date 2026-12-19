import { Show, SignInButton, UserButton, useAuth } from '@clerk/react';
import { useState } from 'react';
import { Weather } from '../app/types';

interface Props {
  t: number;
  weather: Weather;
  onLoad: (s: { t: number; weather: Weather }) => void;
}

/** Sign-in and saved gardens. Only rendered when a Clerk key is configured. */
export function AuthBar({ t, weather, onLoad }: Props) {
  const { getToken } = useAuth();
  const [status, setStatus] = useState<string | null>(null);

  const save = async () => {
    const token = await getToken();
    const res = await fetch('/api/garden', {
      method: 'PUT',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
      body: JSON.stringify({ t, weather }),
    });
    setStatus(res.ok ? 'Garden saved.' : 'Could not save. Try again.');
  };

  const load = async () => {
    const token = await getToken();
    const res = await fetch('/api/garden', { headers: { authorization: `Bearer ${token}` } });
    if (!res.ok) return setStatus('Could not load.');
    const body = (await res.json()) as { settings: { t: number; weather: Weather } | null };
    if (!body.settings) return setStatus('No saved garden yet.');
    onLoad(body.settings);
    setStatus('Garden loaded.');
  };

  return (
    <div className="hud auth">
      <Show when="signed-out">
        <SignInButton mode="modal">
          <button>Sign in</button>
        </SignInButton>
      </Show>
      <Show when="signed-in">
        <UserButton />
        <button onClick={save}>Save garden</button>
        <button onClick={load}>Load garden</button>
        {status && <span className="note">{status}</span>}
      </Show>
    </div>
  );
}
