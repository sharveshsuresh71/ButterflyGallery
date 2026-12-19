import { Lighting } from '../lighting/Lighting';
import { Garden } from '../environments/Garden';
import { Rain } from '../weather/Rain';
import { Butterflies } from '../../butterflies/Butterflies';
import type { Weather } from '../../app/types';
import type { Species } from '../../butterflies/species/data';
import { Swarm } from '../../butterflies/swarm/Swarm';

interface Props {
  t: number;
  weather: Weather;
  onSelectSpecies: (s: Species) => void;
  formation: Float32Array | null;
}

/** Garden scene: lighting, environment, weather and clickable butterflies. */
export function GardenScene({ t, weather, onSelectSpecies, formation }: Props) {
  return (
    <>
      <Lighting t={t} weather={weather} />
      <Garden />
      <Butterflies onSelect={onSelectSpecies} />
      <Swarm formation={formation} />
      <Rain level={weather === 'rain' ? 1 : 0} />
    </>
  );
}
