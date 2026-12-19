import { SPECIES, Species } from './data';

/** Case-insensitive search across names, family, range and habitat. */
export function searchSpecies(query: string, list: Species[] = SPECIES): Species[] {
  const q = query.trim().toLowerCase();
  if (!q) return list;
  return list.filter((s) =>
    [s.scientificName, s.commonName, s.family, s.range, s.habitat]
      .join(' ')
      .toLowerCase()
      .includes(q),
  );
}

export function getSpecies(id: string): Species | undefined {
  return SPECIES.find((s) => s.id === id);
}
