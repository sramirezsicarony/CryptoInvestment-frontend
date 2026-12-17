import { useEffect, useRef, useState } from 'react';

export type Flash = 'up' | 'down' | null;

/**
 * Indica durante un instante si un valor subió o bajó respecto al render anterior,
 * para resaltar la celda del precio cuando llega una actualización (RF-06).
 */
export function useChangeFlash(value: number | null | undefined, durationMs = 1600): Flash {
  const previous = useRef(value);
  const [flash, setFlash] = useState<Flash>(null);

  useEffect(() => {
    const before = previous.current;
    previous.current = value;
    if (before === null || before === undefined || value === null || value === undefined) return;
    if (before === value) return;

    setFlash(value > before ? 'up' : 'down');
    const timer = window.setTimeout(() => setFlash(null), durationMs);
    return () => window.clearTimeout(timer);
  }, [value, durationMs]);

  return flash;
}
