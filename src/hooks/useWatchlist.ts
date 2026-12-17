import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { cryptoApi } from '../api/cryptoApi';
import { queryKeys } from '../api/queryKeys';
import type { WatchlistEntry } from '../api/types';
import { useNotifications } from './useNotifications';
import { usePreferences } from './usePreferences';
import { errorMessage } from '../utils/errors';

/**
 * Lista de seguimiento compartida (F2). Vive en el servidor, así que se lee con React Query:
 * cualquier cambio hecho desde otro dispositivo llega por SSE o, como respaldo, en el
 * siguiente ciclo de actualización.
 */
export function useWatchlist() {
  const { refreshMs } = usePreferences();
  return useQuery({
    queryKey: queryKeys.watchlist,
    queryFn: ({ signal }) => cryptoApi.getWatchlist(signal),
    refetchInterval: refreshMs,
  });
}

/** Agregar y quitar monedas, con actualización inmediata de la interfaz. */
export function useWatchlistMutations() {
  const queryClient = useQueryClient();
  const { notify } = useNotifications();

  const backfill = useMutation({
    mutationFn: (cmcId: number) => cryptoApi.backfillHistory(cmcId),
    onSuccess: (result, cmcId) => {
      if (result.inserted > 0) {
        queryClient.invalidateQueries({ queryKey: queryKeys.historyCoin(cmcId) });
        queryClient.invalidateQueries({ queryKey: queryKeys.watchlist });
      }
    },
    onError: (error) =>
      notify('warning', `No se pudo precargar el historial: ${errorMessage(error)}`),
  });

  const add = useMutation({
    mutationFn: (cmcId: number) => cryptoApi.addToWatchlist(cmcId),
    onSuccess: ({ data, warning }) => {
      // La moneda aparece al instante con sus datos, sin esperar otra petición.
      queryClient.setQueryData<WatchlistEntry[]>(queryKeys.watchlist, (current = []) =>
        current.some((entry) => entry.cmcId === data.cmcId) ? current : [...current, data],
      );
      queryClient.invalidateQueries({ queryKey: queryKeys.quotes });
      queryClient.invalidateQueries({ queryKey: ['coins', 'search'] });
      notify('success', `${data.name} (${data.symbol}) agregada a la lista`);
      if (warning) notify('warning', warning.message);
      // La precarga del historial va aparte para que el alta responda rápido.
      if (!data.historyBackfilled) backfill.mutate(data.cmcId);
    },
    onError: (error) => notify('error', errorMessage(error)),
  });

  const remove = useMutation({
    mutationFn: (entry: WatchlistEntry) => cryptoApi.removeFromWatchlist(entry.cmcId),
    // Actualización optimista: la fila desaparece de inmediato y vuelve si el servidor falla.
    onMutate: async (entry) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.watchlist });
      const previous = queryClient.getQueryData<WatchlistEntry[]>(queryKeys.watchlist);
      queryClient.setQueryData<WatchlistEntry[]>(queryKeys.watchlist, (current = []) =>
        current.filter((item) => item.cmcId !== entry.cmcId),
      );
      return { previous };
    },
    onError: (error, _entry, context) => {
      if (context?.previous) queryClient.setQueryData(queryKeys.watchlist, context.previous);
      notify('error', errorMessage(error));
    },
    onSuccess: (_data, entry) => notify('info', `${entry.name} se quitó de la lista`),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.watchlist });
      queryClient.invalidateQueries({ queryKey: ['coins', 'search'] });
    },
  });

  return { add, remove, backfill };
}
