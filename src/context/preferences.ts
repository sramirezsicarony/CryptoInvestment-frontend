import { createContext } from 'react';

/** Intervalos de actualización que puede elegir el usuario (F4). */
export const REFRESH_OPTIONS = [
  { label: '15 s', ms: 15_000 },
  { label: '30 s', ms: 30_000 },
  { label: '60 s', ms: 60_000 },
  { label: '5 min', ms: 300_000 },
] as const;

export const DEFAULT_REFRESH_MS = 30_000;

export interface PreferencesValue {
  refreshMs: number;
  setRefreshMs: (ms: number) => void;
}

export const PreferencesContext = createContext<PreferencesValue | null>(null);
