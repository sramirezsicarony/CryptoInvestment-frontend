import { buildUrl, request } from './http';
import type {
  ApiWarning,
  HistoryRange,
  HistoryResponse,
  QuotesResponse,
  SearchResult,
  SystemStatus,
  WatchlistEntry,
} from './types';

/**
 * Endpoints de la API propia. Es la única capa del frontend que conoce las rutas;
 * los componentes y hooks solo llaman a estas funciones.
 */
export const cryptoApi = {
  searchCoins(q: string, signal?: AbortSignal) {
    return request<{ data: SearchResult[] }>('/coins/search', {
      query: { q, limit: 8 },
      signal,
    }).then((res) => res.data);
  },

  getWatchlist(signal?: AbortSignal) {
    return request<{ data: WatchlistEntry[] }>('/watchlist', { signal }).then((res) => res.data);
  },

  addToWatchlist(cmcId: number) {
    return request<{ data: WatchlistEntry; warning: ApiWarning | null }>('/watchlist', {
      method: 'POST',
      body: { cmcId },
    });
  },

  removeFromWatchlist(cmcId: number) {
    return request<void>(`/watchlist/${cmcId}`, { method: 'DELETE' });
  },

  backfillHistory(cmcId: number) {
    return request<{ data: { inserted: number; alreadyBackfilled: boolean } }>(
      `/watchlist/${cmcId}/backfill`,
      { method: 'POST' },
    ).then((res) => res.data);
  },

  getQuotes(signal?: AbortSignal) {
    return request<QuotesResponse>('/quotes', { signal });
  },

  getHistory(cmcId: number, range: HistoryRange, signal?: AbortSignal) {
    return request<HistoryResponse>(`/coins/${cmcId}/history`, {
      query: 'range' in range ? { range: range.range } : { from: range.from, to: range.to },
      signal,
    });
  },

  getStatus(signal?: AbortSignal) {
    return request<SystemStatus>('/status', { signal });
  },

  /** URL del canal de Server-Sent Events. */
  streamUrl: () => buildUrl('/stream'),
};
