import type { HistoryRange } from './types';

/**
 * Claves de caché de React Query en un solo lugar: así invalidar ("vuelve a pedir esto")
 * es consistente entre hooks, mutaciones y eventos en tiempo real.
 */
export const queryKeys = {
  search: (q: string) => ['coins', 'search', q] as const,
  watchlist: ['watchlist'] as const,
  quotes: ['quotes'] as const,
  status: ['status'] as const,
  historyAll: ['history'] as const,
  historyCoin: (cmcId: number) => ['history', cmcId] as const,
  history: (cmcId: number, range: HistoryRange) => ['history', cmcId, range] as const,
};
