import { useState } from 'react';
import { FLOCK_COUNT } from '../butterflies/swarm/flock';
import { heartPoints, textPoints } from '../butterflies/formations/shapes';

export function CreatePanel({ onFormation }: { onFormation: (p: Float32Array | null) => void }) {
  const [text, setText] = useState('');
  return (
    <div className="hud panel create">
      <h2>Swarm art</h2>
      <p className="note">Butterflies form a word or shape, then return to natural flight.</p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const t = text.trim().toUpperCase().slice(0, 12);
          if (t) onFormation(textPoints(t, FLOCK_COUNT));
        }}
      >
        <input
          type="text"
          value={text}
          maxLength={12}
          placeholder="Type a word, e.g. HELLO"
          onChange={(e) => setText(e.target.value)}
          aria-label="Word to form"
        />
        <button type="submit">Form word</button>
      </form>
      <div className="row">
        <button onClick={() => onFormation(heartPoints(FLOCK_COUNT))}>Heart</button>
        <button onClick={() => onFormation(null)}>Back to flight</button>
      </div>
    </div>
  );
}
