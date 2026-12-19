import { useMemo, useState } from 'react';
import { SPECIES, Species } from '../butterflies/species/data';
import { searchSpecies } from '../butterflies/species/registry';

export function Discover({ onPick }: { onPick: (s: Species) => void }) {
  const [query, setQuery] = useState('');
  const results = useMemo(() => searchSpecies(query), [query]);
  return (
    <div className="hud panel discover">
      <h2>Butterfly encyclopedia</h2>
      <p className="note">{SPECIES.length} records, web-checked (not yet GBIF/iNaturalist). Target catalogue is about 19,500.</p>
      <input
        type="search"
        placeholder="Search name, family, range or habitat"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        aria-label="Search species"
      />
      <ul>
        {results.map((s) => (
          <li key={s.id}>
            <button onClick={() => onPick(s)}>
              <strong>{s.commonName}</strong> <em>{s.scientificName}</em>
            </button>
          </li>
        ))}
        {results.length === 0 && <li className="note">No matches.</li>}
      </ul>
    </div>
  );
}
