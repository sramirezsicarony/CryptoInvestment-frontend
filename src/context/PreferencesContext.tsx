import { useCallback, useMemo, useState, type ReactNode } from 'react';
import { DEFAULT_REFRESH_MS, PreferencesContext, REFRESH_OPTIONS } from './preferences';

const STORAGE_KEY = 'cryptoinvestment:refreshMs';

function readStoredRefresh(): number {
  try {
    const stored = Number(window.localStorage.getItem(STORAGE_KEY));
    return REFRESH_OPTIONS.some((option) => option.ms === stored) ? stored : DEFAULT_REFRESH_MS;
  } catch {
    return DEFAULT_REFRESH_MS;
  }
}

/**
 * Preferencias de la interfaz de ESTE navegador (no del grupo): el intervalo de
 * actualización se recuerda en localStorage. Es estado de UI, por eso vive en un Context
 * y no en React Query (que guarda solo estado del servidor).
 */
export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [refreshMs, setRefreshState] = useState(readStoredRefresh);

  const setRefreshMs = useCallback((ms: number) => {
    setRefreshState(ms);
    try {
      window.localStorage.setItem(STORAGE_KEY, String(ms));
    } catch {
      // Navegación privada sin almacenamiento: la preferencia dura solo esta sesión.
    }
  }, []);

  const value = useMemo(() => ({ refreshMs, setRefreshMs }), [refreshMs, setRefreshMs]);
  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}
