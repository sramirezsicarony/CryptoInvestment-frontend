# Evidencias de pruebas

Capturas tomadas el 17/12/2026 con Microsoft Edge (Chromium) en modo headless, con la SPA en
`http://localhost:5173` y el backend en `http://localhost:3000` sobre MariaDB, con datos reales de
CoinMarketCap. Las horas están en America/Bogota.

| Archivo | Qué demuestra | Requisito |
| --- | --- | --- |
| `01_escritorio_1366.png` | Página completa a 1366 px: tabla con precio, % 1h/24h/7d, volumen y capitalización, flechas de subida y bajada y gráfica de 7 días. | F3, F5, F6 |
| `02_tablet_768.png` | Página completa a 768 px: tarjetas en dos columnas, sin desplazamiento horizontal. | F6 |
| `03_movil_360.png` | Página completa a 360 px: tarjetas en una columna y controles apilados, sin desplazamiento horizontal. | F6 |
| `04_busqueda.png` | Búsqueda “dog” con resultados del catálogo. | F1 |
| `05_historial_24h.png`, `05_historial_7d.png`, `05_historial_30d.png` | Rangos rápidos del historial con los datos guardados. | F5 |
| `06_historial_desde_hasta.png` | Rango personalizado con fechas desde/hasta. | F5 |
| `07_historial_rango_sin_datos.png` | Rango sin datos guardados: mensaje explicativo en lugar de una gráfica vacía. | F5, F7 |
| `08_historial_fechas_invalidas.png` | Validación: “desde” posterior a “hasta”. | F5, F7 |
| `09_agregar_moneda_perfil_A.png` | Se agrega Dogecoin desde un perfil del navegador, con aviso de confirmación. | F1, F2 |
| `10_persistencia_otro_perfil.png` | Otro perfil aislado (sin cookies ni almacenamiento compartidos, a 768 px) ve la misma lista con Dogecoin: la lista vive en la base de datos. | F2 |
| `11_quitar_moneda.png` | Se quita Dogecoin. Al recargar el segundo perfil ya no aparece. | F2 |
| `12_actualizacion_antes.png`, `13_actualizacion_despues_15s.png` | Con el intervalo en 15 s, la hora de “Última actualización” avanza sola (15:29:14 → 15:29:29) sin recargar la página. | F4 |
| `14_error_api_caida.png` | Se detuvo el backend con la página abierta: aviso “No se puede conectar con el servidor”, estado “Sin conexión” y se siguen mostrando los últimos datos. | F7 |
| `15_error_limite_coinmarketcap.png` | Límite de consultas de CoinMarketCap: aviso con la hora de los datos mostrados y la del reintento. | F7 |

Notas:

- En las tres resoluciones se midió `scrollWidth − clientWidth = 0`, es decir, no hay
  desplazamiento horizontal.
- `15_error_limite_coinmarketcap.png` es una **simulación**: para no agotar los créditos del plan
  gratuito, el navegador reescribe la respuesta de `/api/quotes` con el mismo `meta.providerError`
  que el backend envía cuando CoinMarketCap responde 429. Ese caso del backend está cubierto por las
  pruebas automáticas del cliente de CoinMarketCap.
- El resto de las capturas usan la aplicación y los datos reales, sin simulaciones.
