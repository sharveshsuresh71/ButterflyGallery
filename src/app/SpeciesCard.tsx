import { Species } from '../butterflies/species/data';

export function SpeciesCard({ species, onClose }: { species: Species; onClose: () => void }) {
  return (
    <aside className="hud card" role="dialog" aria-label={species.commonName}>
      <button className="close" onClick={onClose} aria-label="Close">×</button>
      <h2>{species.commonName}</h2>
      <p className="sci"><em>{species.scientificName}</em></p>
      <span className={species.checkStatus === 'web-checked' ? 'badge ok' : 'badge draft'}>
        {species.checkStatus === 'web-checked' ? 'Web-checked' : 'Unverified draft'}
      </span>
      <dl>
        <dt>Family</dt><dd>{species.family}</dd>
        <dt>Range</dt><dd>{species.range}</dd>
        <dt>Habitat</dt><dd>{species.habitat}</dd>
        <dt>Host plants</dt><dd>{species.hostPlants.length ? species.hostPlants.join('; ') : 'Not yet sourced'}</dd>
        <dt>Conservation</dt><dd>{species.conservationNote}</dd>
      </dl>
      <p className="source">Sources: {species.sources.length} web references. Not yet checked against GBIF or iNaturalist.</p>
    </aside>
  );
}
