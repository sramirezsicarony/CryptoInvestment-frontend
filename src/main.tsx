import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ApiError } from './api/http';
import App from './App';
import { NotificationsProvider } from './context/NotificationsContext';
import { PreferencesProvider } from './context/PreferencesContext';
import './index.css';

/**
 * React Query administra el ESTADO DEL SERVIDOR (lista, cotizaciones, historial):
 * caché, reintentos, polling y sincronización entre componentes.
 */
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Los errores de validación (4xx) no se reintentan; los de red o 5xx sí, 2 veces.
      retry: (failureCount, error) =>
        failureCount < 2 &&
        !(error instanceof ApiError && error.status >= 400 && error.status < 500),
      staleTime: 10_000,
    },
    mutations: { retry: false },
  },
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <PreferencesProvider>
        <NotificationsProvider>
          <App />
        </NotificationsProvider>
      </PreferencesProvider>
    </QueryClientProvider>
  </StrictMode>,
);
