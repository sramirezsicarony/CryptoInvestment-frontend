import { useQuery } from '@tanstack/react-query';
import { cryptoApi } from '../api/cryptoApi';
import { queryKeys } from '../api/queryKeys';

/** Estado del sistema (proveedor, datos y créditos) para el pie y el indicador. */
export function useSystemStatus() {
  return useQuery({
    queryKey: queryKeys.status,
    queryFn: ({ signal }) => cryptoApi.getStatus(signal),
    refetchInterval: 60_000,
  });
}
