import { useEffect, useState } from 'react';

/**
 * Devuelve el valor solo cuando deja de cambiar durante `delayMs`.
 * Evita una petición por cada tecla en el buscador.
 */
export function useDebouncedValue<T>(value: T, delayMs = 300): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), delayMs);
    return () => window.clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}
