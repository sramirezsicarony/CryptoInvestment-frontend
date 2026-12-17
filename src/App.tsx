import { useMemo, useState } from 'react';
import { ApiError } from './api/http';
import type { WatchlistEntry } from './api/types';
import styles from './App.module.css';
import { Panel } from './components/common/Panel';
import { DataHealthAlert } from './components/feedback/DataHealthAlert';
import { Toaster } from './components/feedback/Toaster';
import { PriceHistoryPanel } from './components/history/PriceHistoryPanel';
import { AppFooter } from './components/layout/AppFooter';
import { AppHeader, type ConnectionState } from './components/layout/AppHeader';
import { CoinSearch } from './components/search/CoinSearch';
import { WatchlistBoard } from './components/watchlist/WatchlistBoard';
import { useLiveUpdates } from './hooks/useLiveUpdates';
import { useQuotes } from './hooks/useQuotes';
import { useSystemStatus } from './hooks/useSystemStatus';
import { useWatchlist, useWatchlistMutations } from './hooks/useWatchlist';

/**
 * Página única (SPA) de CryptoInvestment. Orquesta los hooks de datos y reparte el estado
 * a los componentes de presentación; ninguna acción recarga la página.
 */
export default function App() {
  const watchlist = useWatchlist();
  const quotes = useQuotes();
  const status = useSystemStatus();
  const liveStatus = useLiveUpdates();
  const { add, remove } = useWatchlistMutations();
  const [chartCmcId, setChartCmcId] = useState<number | null>(null);

  // La lista dice QUÉ monedas se siguen; /quotes trae sus precios más recientes.
  const entries = useMemo<WatchlistEntry[]>(() => {
    const latest = new Map(quotes.data?.data.map((quote) => [quote.cmcId, quote]));
    return (watchlist.data ?? []).map((entry) => ({
      ...entry,
      quote: latest.get(entry.cmcId) ?? entry.quote,
    }));
  }, [watchlist.data, quotes.data]);

  // Si la moneda de la gráfica se quitó (aquí o en otro dispositivo), se usa la primera.
  const selectedCmcId = entries.some((entry) => entry.cmcId === chartCmcId)
    ? chartCmcId
    : (entries[0]?.cmcId ?? null);

  const offline = quotes.error instanceof ApiError && quotes.error.isNetworkError;
  const connection: ConnectionState = offline
    ? 'offline'
    : quotes.data?.meta.stale
      ? 'stale'
      : liveStatus === 'open'
        ? 'live'
        : 'polling';

  const refreshAll = () => {
    void quotes.refetch();
    void watchlist.refetch();
    void status.refetch();
  };

  const showChart = (entry: WatchlistEntry) => {
    setChartCmcId(entry.cmcId);
    document.getElementById('history')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <>
      <AppHeader
        connection={connection}
        lastRefreshAt={quotes.dataUpdatedAt || null}
        isRefreshing={quotes.isFetching}
        onRefresh={refreshAll}
      />

      <main className={styles.main}>
        <DataHealthAlert quotes={quotes.data} quotesError={quotes.error} />

        <Panel
          id="search"
          title="Agregar criptomonedas"
          subtitle="Busca por nombre o símbolo, por ejemplo “bitcoin” o “BTC”."
        >
          <CoinSearch
            onAdd={(coin) => add.mutate(coin.cmcId)}
            addingCmcId={add.isPending ? (add.variables ?? null) : null}
          />
        </Panel>

        <WatchlistBoard
          entries={entries}
          isLoading={watchlist.isLoading}
          selectedCmcId={selectedCmcId}
          removingCmcId={remove.isPending ? (remove.variables?.cmcId ?? null) : null}
          onShowChart={showChart}
          onRemove={(entry) => remove.mutate(entry)}
        />

        <PriceHistoryPanel
          entries={entries}
          selectedCmcId={selectedCmcId}
          onSelect={setChartCmcId}
        />
      </main>

      <AppFooter status={status.data} />
      <Toaster />
    </>
  );
}
