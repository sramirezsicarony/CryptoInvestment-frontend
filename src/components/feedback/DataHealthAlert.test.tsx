import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ApiError } from '../../api/http';
import type { QuotesResponse } from '../../api/types';
import { DataHealthAlert } from './DataHealthAlert';

function quotes(meta: Partial<QuotesResponse['meta']>): QuotesResponse {
  return {
    data: [
      {
        cmcId: 1,
        price: 1,
        percentChange1h: 0,
        percentChange24h: 0,
        percentChange7d: 0,
        volume24h: 0,
        marketCap: 0,
        quotedAt: '2026-12-17T20:00:00Z',
      },
    ],
    meta: {
      lastUpdatedAt: '2026-12-17T20:00:00Z',
      stale: false,
      snapshotIntervalMinutes: 5,
      serverTime: '2026-12-17T20:01:00Z',
      providerError: null,
      ...meta,
    },
  };
}

describe('DataHealthAlert', () => {
  it('no muestra nada si los datos están al día', () => {
    const { container } = render(<DataHealthAlert quotes={quotes({})} quotesError={null} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('avisa cuando el servidor no responde y de qué hora son los datos', () => {
    render(
      <DataHealthAlert
        quotes={quotes({})}
        quotesError={new ApiError('NETWORK_ERROR', 'sin red', 0)}
      />,
    );
    expect(screen.getByRole('alert')).toHaveTextContent('No se puede conectar con el servidor');
    expect(screen.getByRole('alert')).toHaveTextContent('Se muestran los datos de las');
  });

  it('avisa el límite de consultas excedido', () => {
    render(
      <DataHealthAlert
        quotes={quotes({
          providerError: {
            code: 'PROVIDER_RATE_LIMIT',
            message: 'límite',
            at: '2026-12-17T20:00:00Z',
            retryAt: '2026-12-17T20:01:00Z',
          },
        })}
        quotesError={null}
      />,
    );
    expect(screen.getByRole('status')).toHaveTextContent(
      'Se alcanzó el límite de consultas a CoinMarketCap',
    );
  });

  it('avisa que el proveedor no responde cuando los datos quedaron viejos', () => {
    render(
      <DataHealthAlert
        quotes={quotes({
          stale: true,
          providerError: {
            code: 'PROVIDER_UNAVAILABLE',
            message: 'caído',
            at: '2026-12-17T20:00:00Z',
          },
        })}
        quotesError={null}
      />,
    );
    expect(screen.getByRole('status')).toHaveTextContent('El proveedor de datos no responde');
  });
});
