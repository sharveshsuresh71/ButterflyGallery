import { SECTIONS, Section } from './types';

interface Props {
  current: Section;
  onSelect: (s: Section) => void;
}

export function Navigation({ current, onSelect }: Props) {
  return (
    <nav aria-label="Main">
      {SECTIONS.map((s) => {
        const available = s.phase === null;
        return (
          <button
            key={s.id}
            className={current === s.id ? 'active' : ''}
            disabled={!available}
            title={available ? s.label : `Coming in phase ${s.phase}`}
            onClick={() => onSelect(s.id)}
          >
            {s.label}
          </button>
        );
      })}
    </nav>
  );
}
