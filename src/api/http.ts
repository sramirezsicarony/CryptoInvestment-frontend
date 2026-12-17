/**
 * Cliente HTTP mínimo sobre fetch. Convierte cualquier fallo en un ApiError con un código
 * estable, para que la interfaz decida el mensaje sin depender del texto del servidor.
 */

export const API_BASE_URL = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '');

/** Tiempo máximo de espera de una petición a nuestra API. */
const REQUEST_TIMEOUT_MS = 15_000;

export class ApiError extends Error {
  readonly code: string;
  /** Estado HTTP; 0 cuando el servidor no respondió. */
  readonly status: number;
  readonly details?: unknown;

  constructor(code: string, message: string, status: number, details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
    this.details = details;
  }

  /** El servidor no respondió (caído, sin red o tiempo agotado). */
  get isNetworkError(): boolean {
    return this.status === 0;
  }
}

type Query = Record<string, string | number | undefined>;

/** Respuestas de un proxy intermedio cuando el backend está caído o no responde a tiempo. */
const GATEWAY_STATUSES = new Set([502, 503, 504]);

function networkError(): ApiError {
  return new ApiError(
    'NETWORK_ERROR',
    'No se puede conectar con el servidor. Revisa tu conexión; se reintentará automáticamente.',
    0,
  );
}

export function buildUrl(path: string, query?: Query): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined && value !== '') params.set(key, String(value));
  }
  const search = params.toString();
  return `${API_BASE_URL}/api${path}${search ? `?${search}` : ''}`;
}

export async function request<T>(
  path: string,
  options: { method?: string; body?: unknown; query?: Query; signal?: AbortSignal } = {},
): Promise<T> {
  const signals = [AbortSignal.timeout(REQUEST_TIMEOUT_MS)];
  if (options.signal) signals.push(options.signal);

  let response: Response;
  try {
    response = await fetch(buildUrl(path, options.query), {
      method: options.method ?? 'GET',
      headers: options.body ? { 'Content-Type': 'application/json' } : undefined,
      body: options.body ? JSON.stringify(options.body) : undefined,
      signal: AbortSignal.any(signals),
    });
  } catch (error) {
    // Una cancelación de React Query (el usuario siguió escribiendo) se propaga tal cual.
    if (options.signal?.aborted) throw error;
    throw networkError();
  }

  if (response.status === 204) return undefined as T;

  const body = (await response.json().catch(() => null)) as
    (T & { error?: { code: string; message: string; details?: unknown } }) | null;

  if (!response.ok) {
    const error = body?.error;
    // 502/503/504 sin el formato de error de la API los genera el proxy (Vite, nginx…) cuando el
    // backend no responde: para el usuario es lo mismo que no poder conectarse.
    if (!error && GATEWAY_STATUSES.has(response.status)) throw networkError();
    throw new ApiError(
      error?.code ?? 'HTTP_ERROR',
      error?.message ?? `El servidor respondió con un error (${response.status}).`,
      response.status,
      error?.details,
    );
  }

  return body as T;
}
