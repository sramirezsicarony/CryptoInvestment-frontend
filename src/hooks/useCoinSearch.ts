import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { cryptoApi } from '../api/cryptoApi';
import { queryKeys } from '../api/queryKeys';
import { useDebouncedValue } from './useDebouncedValue';

/**
 * Búsqueda de monedas por nombre o símbolo (F1), con espera de 300 ms entre teclas.
 * React Query cancela la petición anterior si el usuario sigue escribiendo y guarda en
 * caché los resultados de cada término durante 1 minuto.
 */
export function useCoinSearch(term: string) {
  const debounced = useDebouncedValue(term.trim(), 300);

  const query = useQuery({
    queryKey: queryKeys.search(debounced.toLowerCase()),
    queryFn: ({ signal }) => cryptoApi.searchCoins(debounced, signal),
    enabled: debounced.length >= 1,
    staleTime: 60_000,
    placeholderData: keepPreviousData,
  });

  return {
    ...query,
    /** El usuario sigue escribiendo y aún no se lanzó la búsqueda. */
    isDebouncing: term.trim() !== debounced,
    term: debounced,
  };
}
