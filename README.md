# CryptoInvestment — Frontend

SPA en **React + TypeScript + Vite** para seguir criptomonedas en tiempo real: búsqueda, lista de
seguimiento persistente, panel de cotizaciones con actualización automática e historial de precios
con gráfica. Consume la API del [backend](https://github.com/sramirezsicarony/CryptoInvestment-backend); nunca habla con
CoinMarketCap ni conoce su clave.

Prueba técnica para IGNIWEB S.A.S.

**Aplicación desplegada:** <https://node.3-148-89-98.sslip.io> (la SPA y la API se sirven desde el mismo dominio).

## Funcionalidades

| # | Requisito | Dónde |
| --- | --- | --- |
| F1 | Buscar por nombre o símbolo y agregar a la lista | `CoinSearch`: combobox accesible con teclado (↑ ↓ Enter Esc), búsqueda con espera de 300 ms. |
| F2 | Lista de seguimiento persistente | Se guarda en MySQL a través de la API. Se ve igual en otro navegador o equipo. Quitar es optimista, con reversión si falla. |
| F3 | Precio, % 1h/24h/7d, volumen 24h y capitalización, con indicación de subida o bajada | `WatchlistBoard`: tabla en escritorio y tarjetas en tablet y móvil. Flechas ▲ ▼ y color, y destello cuando cambia el precio. |
| F4 | Actualización automática configurable y hora de la última actualización | Selector de 15 s / 30 s / 60 s / 5 min (se recuerda en `localStorage`) y botón “Actualizar”. La cabecera muestra la hora y el estado de la conexión. |
| F5 | Historial con fechas desde/hasta y rangos rápidos 24h/7d/30d | `PriceHistoryPanel`: datos guardados en MySQL por la tarea programada; gráfica de área con Recharts. |
| F6 | Diseño responsive | Probado a 360, 768 y 1366 px sin desplazamiento horizontal. |
| F7 | Manejo de errores visible | Avisos de API caída, límite de CoinMarketCap y datos atrasados; notificaciones; estados vacíos y de carga. |

## Stack y decisiones

| Pieza | Elección | Por qué |
| --- | --- | --- |
| Build | Vite 8 | Arranque y recarga instantáneos; proxy de `/api` en desarrollo. |
| UI | React 19 con hooks | Componentes de función; la lógica vive en hooks propios (`useWatchlist`, `useQuotes`, `useHistory`…). |
| Estado del servidor | TanStack Query 5 | Caché, reintentos, `refetchInterval` para el polling, actualizaciones optimistas e invalidación. Evita guardar a mano en un store global datos que ya son del servidor. |
| Estado de la interfaz | Context + `useReducer` | Solo dos piezas globales pequeñas: preferencias (intervalo de actualización) y notificaciones. No justifica Redux ni Zustand. |
| Tiempo real | `EventSource` (SSE) | El backend avisa cuando llegan cotizaciones nuevas y la SPA invalida sus consultas. Si el SSE cae, el polling sigue funcionando. |
| Gráficas | Recharts 3 | Declarativa en React, con área, tooltip y ejes personalizables, y responsive con `ResponsiveContainer`. Suficiente para una serie temporal sin el peso de ECharts ni el bajo nivel de D3. |
| Estilos | CSS Modules + variables CSS | Estilos con alcance de componente y sin dependencias; variables para colores y espaciado. |
| Calidad | TypeScript estricto, oxlint, Prettier | Linter rápido incluido en la plantilla de Vite. |
| Pruebas | Vitest + Testing Library + jsdom | Mismo motor que Vite. |

Las fechas viajan en UTC y se muestran en la zona `America/Bogota` (configurable).

## Estructura

```
src/
├── api/            Cliente HTTP (timeout, errores tipados), endpoints y claves de React Query
├── hooks/          useWatchlist, useQuotes, useHistory, useCoinSearch, useLiveUpdates, useSystemStatus…
├── context/        Preferencias y notificaciones (Context + reducer)
├── components/
│   ├── layout/     Cabecera (estado, última actualización, intervalo) y pie
│   ├── search/     Buscador
│   ├── watchlist/  Tabla y tarjetas de cotizaciones
│   ├── history/    Rango de fechas y gráfica
│   ├── feedback/   Avisos y notificaciones
│   └── common/     Panel, logo, variación con flecha
├── utils/          Formato de moneda y porcentajes, fechas por zona horaria, marcas del eje X
├── App.tsx         Composición de la página
└── main.tsx        QueryClient y proveedores
```

## Requisitos

- Node.js 22 o superior y npm 10.
- El backend corriendo (por defecto en `http://localhost:3000`).

## Instalación y ejecución

```bash
git clone https://github.com/sramirezsicarony/CryptoInvestment-frontend.git crypto-investment-frontend
cd crypto-investment-frontend
npm install
cp .env.example .env        # opcional; en PowerShell: Copy-Item .env.example .env
npm run dev
```

Abra <http://localhost:5173>. En desarrollo Vite reenvía `/api` al backend, así que no hace falta
configurar CORS ni URLs.

Producción:

```bash
npm run build      # genera dist/
npm run preview    # sirve dist/ en http://localhost:4173 para revisarlo
```

`dist/` es estático: puede servirse con nginx, Apache, Caddy o cualquier CDN. El servidor debe
devolver `index.html` en rutas desconocidas y reenviar `/api` al backend, o bien compilar con
`VITE_API_URL` apuntando a la URL pública de la API (añadiéndola a `CORS_ORIGINS` del backend). Para
el SSE, desactive el buffer del proxy en `/api/stream` (en nginx: `proxy_buffering off`).

## Variables de entorno

Las variables `VITE_*` se incrustan en el build: **no** ponga secretos aquí.

| Variable | Por defecto | Descripción |
| --- | --- | --- |
| `VITE_API_URL` | vacío | URL base de la API. Vacío = mismo origen (`/api`). |
| `VITE_DEV_API_PROXY` | `http://localhost:3000` | Solo desarrollo: a dónde reenvía Vite `/api`. |
| `VITE_DISPLAY_TIMEZONE` | `America/Bogota` | Zona horaria en la que se muestran las fechas. |

## Scripts

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo. |
| `npm run build` | Comprueba tipos y compila. |
| `npm run preview` | Sirve el build. |
| `npm test` | Pruebas con Vitest. |
| `npm run typecheck` | Solo comprobación de tipos. |
| `npm run lint` | oxlint. |
| `npm run format` | Prettier. |

## Pruebas

```bash
npm test
```

Cubren el formato de precios, volúmenes y porcentajes; la conversión de fechas por zona horaria; el
reducer de notificaciones; las marcas del eje de la gráfica; los avisos de API caída, límite de uso y
datos atrasados; y la lista de cotizaciones (valores, flechas de subida y bajada, quitar una moneda,
abrir su gráfica y lista vacía).

## Evidencias

Las capturas de las pruebas manuales (360, 768 y 1366 px, actualización dinámica, persistencia y
casos de error) están en [`docs/evidencias`](docs/evidencias).
