import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { cryptoApi } from '../api/cryptoApi';
import { queryKeys } from '../api/queryKeys';

export type LiveStatus = 'connecting' | 'open' | 'closed';

/**
 * Se suscribe a los Server-Sent Events del backend (/api/stream) y, cuando llega un evento,
 * invalida las consultas afectadas para que React Query las vuelva a pedir al instante.
 *
 * Es una mejora sobre el polling: si el canal se cae, EventSource reintenta solo y,
 * mientras tanto, la interfaz sigue actualizándose con su intervalo normal.
 */
export function useLiveUpdates(): LiveStatus {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<LiveStatus>(() =>
    typeof EventSource === 'undefined' ? 'closed' : 'connecting',
  );

  useEffect(() => {
    // Navegadores sin EventSource: solo polling.
    if (typeof EventSource === 'undefined') return;

    const source = new EventSource(cryptoApi.streamUrl());
    const invalidate = (...keys: (readonly unknown[])[]) => {
      for (const queryKey of keys) queryClient.invalidateQueries({ queryKey });
    };

    source.onopen = () => setStatus('open');
    source.onerror = () =>
      setStatus(source.readyState === EventSource.CLOSED ? 'closed' : 'connecting');

    source.addEventListener('quotes.updated', () =>
      invalidate(queryKeys.quotes, queryKeys.historyAll, queryKeys.status),
    );
    source.addEventListener('watchlist.changed', () =>
      invalidate(queryKeys.watchlist, queryKeys.quotes, ['coins', 'search']),
    );
    source.addEventListener('history.updated', (event) => {
      const { cmcId } = JSON.parse((event as MessageEvent<string>).data) as { cmcId: number };
      invalidate(queryKeys.historyCoin(cmcId));
    });
    source.addEventListener('provider.status', () =>
      invalidate(queryKeys.quotes, queryKeys.status),
    );

    return () => source.close();
  }, [queryClient]);

  return status;
}
