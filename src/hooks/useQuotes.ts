import { useQuery } from '@tanstack/react-query';
import { cryptoApi } from '../api/cryptoApi';
import { queryKeys } from '../api/queryKeys';
import { usePreferences } from './usePreferences';

/**
 * Cotizaciones actuales con actualización automática (F4): React Query vuelve a pedirlas
 * cada `refreshMs` sin recargar la página. Con la pestaña oculta se pausa
 * (refetchIntervalInBackground: false) y al volver se actualiza (refetchOnWindowFocus).
 * Si una petición falla, se conservan los últimos datos en pantalla.
 */
export function useQuotes() {
  const { refreshMs } = usePreferences();
  return useQuery({
    queryKey: queryKeys.quotes,
    queryFn: ({ signal }) => cryptoApi.getQuotes(signal),
    refetchInterval: refreshMs,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: true,
  });
}
