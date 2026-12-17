import { ApiError } from '../api/http';

/** Mensaje para el usuario a partir de cualquier error (nunca muestra trazas técnicas). */
export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  return 'Ocurrió un error inesperado. Intenta de nuevo.';
}
