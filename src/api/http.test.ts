import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError, request } from './http';

function mockFetch(response: Response | Error) {
  vi.stubGlobal(
    'fetch',
    vi.fn(() => (response instanceof Error ? Promise.reject(response) : Promise.resolve(response))),
  );
}

async function errorOf(promise: Promise<unknown>): Promise<ApiError> {
  try {
    await promise;
  } catch (error) {
    if (error instanceof ApiError) return error;
    throw error;
  }
  throw new Error('La petición no falló');
}

afterEach(() => vi.unstubAllGlobals());

describe('request', () => {
  it('devuelve el cuerpo JSON de una respuesta correcta', async () => {
    mockFetch(Response.json({ data: [1, 2] }));
    await expect(request('/watchlist')).resolves.toEqual({ data: [1, 2] });
  });

  it('usa el código y el mensaje de error de la API', async () => {
    mockFetch(
      Response.json(
        { error: { code: 'ALREADY_IN_WATCHLIST', message: 'Ya está en la lista' } },
        { status: 409 },
      ),
    );
    const error = await errorOf(request('/watchlist', { method: 'POST', body: { cmcId: 1 } }));
    expect(error.code).toBe('ALREADY_IN_WATCHLIST');
    expect(error.status).toBe(409);
    expect(error.isNetworkError).toBe(false);
  });

  it('trata un fallo de red como servidor inalcanzable', async () => {
    mockFetch(new TypeError('Failed to fetch'));
    const error = await errorOf(request('/quotes'));
    expect(error.isNetworkError).toBe(true);
  });

  it('trata un 502 del proxy sin cuerpo de la API como servidor inalcanzable', async () => {
    mockFetch(new Response('', { status: 502 }));
    const error = await errorOf(request('/quotes'));
    expect(error.code).toBe('NETWORK_ERROR');
    expect(error.isNetworkError).toBe(true);
  });

  it('respeta un 503 de la propia API (p. ej. límite de CoinMarketCap)', async () => {
    mockFetch(
      Response.json(
        { error: { code: 'PROVIDER_RATE_LIMIT', message: 'Límite alcanzado' } },
        { status: 503 },
      ),
    );
    const error = await errorOf(request('/watchlist', { method: 'POST', body: { cmcId: 1 } }));
    expect(error.code).toBe('PROVIDER_RATE_LIMIT');
    expect(error.isNetworkError).toBe(false);
  });
});
