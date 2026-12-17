import { ApiError } from '../../api/http';
import type { QuotesResponse } from '../../api/types';
import { formatTime } from '../../utils/format';
import { Alert } from './Alert';

/** Cierra la frase sin duplicar el punto cuando la hora ya termina en «p. m.». */
const sentence = (text: string) => (text.endsWith('.') ? text : `${text}.`);

interface DataHealthAlertProps {
  quotes: QuotesResponse | undefined;
  quotesError: unknown;
}

/**
 * Explica al usuario, en lenguaje claro, por qué los datos podrían no estar al día (F7):
 * el servidor no responde, CoinMarketCap no responde, se excedió el límite de consultas o
 * la clave no es válida. Siempre indica de qué hora son los datos que se están mostrando.
 */
export function DataHealthAlert({ quotes, quotesError }: DataHealthAlertProps) {
  const shownAt = quotes?.meta.lastUpdatedAt ? formatTime(quotes.meta.lastUpdatedAt) : null;
  const shownText = shownAt ? sentence(`Se muestran los datos de las ${shownAt}`) : '';

  if (quotesError instanceof ApiError && quotesError.isNetworkError) {
    return (
      <Alert tone="error" title="No se puede conectar con el servidor">
        {shownText} Se reintentará automáticamente.
      </Alert>
    );
  }
  if (quotesError) {
    return (
      <Alert tone="error" title="No se pudieron actualizar los datos">
        {quotesError instanceof ApiError ? quotesError.message : ''} {shownText}
      </Alert>
    );
  }

  const providerError = quotes?.meta.providerError;
  if (providerError?.code === 'PROVIDER_RATE_LIMIT') {
    const retry = providerError.retryAt
      ? ` ${sentence(`Se reintentará a las ${formatTime(providerError.retryAt)}`)}`
      : '';
    return (
      <Alert tone="warning" title="Se alcanzó el límite de consultas a CoinMarketCap">
        {shownText}
        {retry}
      </Alert>
    );
  }
  if (providerError?.code === 'PROVIDER_NOT_CONFIGURED') {
    return (
      <Alert tone="error" title="El servicio de datos no está configurado">
        La clave de CoinMarketCap falta o no es válida. {shownText}
      </Alert>
    );
  }
  if (providerError && quotes?.meta.stale) {
    return (
      <Alert tone="warning" title="El proveedor de datos no responde">
        {shownText} Se reintentará en la próxima actualización programada.
      </Alert>
    );
  }
  if (quotes?.meta.stale && quotes.data.length > 0) {
    return (
      <Alert tone="info" title="Los datos están desactualizados">
        {shownText} La próxima instantánea se toma cada {quotes.meta.snapshotIntervalMinutes} min.
      </Alert>
    );
  }
  return null;
}
