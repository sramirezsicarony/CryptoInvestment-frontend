/**
 * Tipos de las respuestas de la API del backend (el contrato entre front y back).
 * Las fechas viajan como texto ISO 8601 en UTC.
 */

export interface Coin {
  cmcId: number;
  name: string;
  symbol: string;
  slug: string;
  rank: number | null;
  logoUrl: string;
}

export interface SearchResult extends Coin {
  inWatchlist: boolean;
}

export interface Quote {
  price: number;
  percentChange1h: number | null;
  percentChange24h: number | null;
  percentChange7d: number | null;
  volume24h: number | null;
  marketCap: number | null;
  quotedAt: string;
}

export interface WatchlistEntry extends Coin {
  addedAt: string;
  position: number;
  historyBackfilled: boolean;
  quote: Quote | null;
}

export interface CurrentQuote extends Quote {
  cmcId: number;
}

export interface ProviderError {
  code: string;
  message: string;
  at: string;
  retryAt?: string;
}

export interface QuotesResponse {
  data: CurrentQuote[];
  meta: {
    lastUpdatedAt: string | null;
    stale: boolean;
    snapshotIntervalMinutes: number;
    serverTime: string;
    providerError: ProviderError | null;
  };
}

export interface ApiWarning {
  code: string;
  message: string;
}

export interface HistoryPoint {
  /** Milisegundos desde época (UTC). */
  t: number;
  price: number;
}

export interface HistoryResponse {
  data: HistoryPoint[];
  meta: {
    cmcId: number;
    symbol: string;
    name: string;
    from: string;
    to: string;
    totalPoints: number;
    points: number;
    sampled: boolean;
  };
}

export type QuickRange = '24h' | '7d' | '30d';

export type HistoryRange = { range: QuickRange } | { from: string; to: string };

export interface SystemStatus {
  level: 'ok' | 'degraded' | 'down';
  provider: {
    configured: boolean;
    lastSuccessAt: string | null;
    lastError: ProviderError | null;
    cooldownUntil: string | null;
  };
  data: {
    lastSnapshotAt: string | null;
    stale: boolean;
    watchlistCount: number;
    catalogCount: number;
  };
  credits: {
    monthlyLimit: number;
    usedThisMonth: number;
    leftThisMonth: number;
    usedToday: number;
    rateLimitPerMinute: number;
    resetsAt: string;
  } | null;
  settings: {
    snapshotIntervalMinutes: number;
    schedulerEnabled: boolean;
    watchlistMaxItems: number;
    displayTimezone: string;
    currency: string;
  };
  serverTime: string;
}
