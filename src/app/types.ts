export type CameraMode = 'first' | 'third';

export type Weather = 'clear' | 'rain';

export type Section = 'explore' | 'discover' | 'create' | 'music' | 'meditation' | 'avatar' | 'settings' | 'letterbloom';

export interface SectionInfo {
  id: Section;
  label: string;
  phase: number | null; // null = available now
}

export const SECTIONS: SectionInfo[] = [
  { id: 'explore', label: 'Explore', phase: null },
  { id: 'discover', label: 'Discover', phase: null },
  { id: 'create', label: 'Create', phase: null },
  { id: 'music', label: 'Music', phase: null },
  { id: 'meditation', label: 'Meditation', phase: null },
  { id: 'avatar', label: 'Avatar', phase: null },
  { id: 'settings', label: 'Settings', phase: 7 },
  { id: 'letterbloom', label: 'Letterbloom', phase: null },
];
