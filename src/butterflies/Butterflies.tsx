import { useMemo } from 'react';
import { Butterfly } from './models/Butterfly';
import { SPECIES, Species } from './species/data';
import { placeFlowers } from '../world/layout';

/** Places one placeholder butterfly on each of a set of flowers, cycling through species. */
export function Butterflies({ onSelect }: { onSelect: (s: Species) => void }) {
  const spots = useMemo(() => placeFlowers(SPECIES.length * 2, 33), []);
  return (
    <>
      {spots.map((p, i) => (
        <Butterfly
          key={i}
          position={[p.x, 1.1, p.z]}
          species={SPECIES[i % SPECIES.length]}
          seed={i * 1.7}
          onSelect={onSelect}
        />
      ))}
    </>
  );
}
