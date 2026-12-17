import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { cryptoApi } from '../api/cryptoApi';
import { queryKeys } from '../api/queryKeys';
import type { HistoryRange } from '../api/types';

/**
 * Serie histórica de una moneda en un rango (F5). Mientras llega el nuevo rango se
 * mantiene la gráfica anterior, para que no parpadee.
 */
export function useHistory(cmcId: number | null, range: HistoryRange) {
  return useQuery({
    queryKey: queryKeys.history(cmcId ?? 0, range),
    queryFn: ({ signal }) => cryptoApi.getHistory(cmcId!, range, signal),
    enabled: cmcId !== null,
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });
}
