# Architecture

## Request and state flow

```mermaid
flowchart LR
  UI[React routes and components] --> Hooks[Weather and search hooks]
  Hooks --> Cache[TanStack Query cache]
  Cache --> API[Typed Open-Meteo adapter]
  API --> Geo[Geocoding API]
  API --> Forecast[Forecast API]
  API --> Air[Air Quality API]
  API --> Archive[Archive API]
  UI --> Stores[Zustand persisted preferences and locations]
  Cache --> Persist[Local query cache]
  UI --> Map[Leaflet and OpenStreetMap tiles]
```

## Application layers

- **Routes:** `src/app/App.tsx` lazily loads the dashboard and seven tool/settings routes. `AppShell` owns shared navigation, theme application and responsive layout.
- **Components:** `src/components/weather` contains reusable forecast, AQI and search UI; `src/components/maps` isolates Leaflet behind a lazy route.
- **Data access:** `src/services/api/openMeteo.ts` builds provider requests, aborts timed-out/cancelled requests, normalizes payloads and translates common transport failures into readable service errors.
- **Server state:** `src/hooks/useWeather.ts` and `useLocationSearch.ts` provide query keys, stale times, retries, cache policies and cancellation signals. React Query cache persists for up to 24 hours.
- **Client state:** `src/stores` persists theme, units, alert preferences, selected/favorite/recent cities. Device-derived coordinates are filtered out of persisted location lists.
- **Domain utilities:** `src/utils` maps WMO conditions, evaluates U.S. AQI bands and forecast-based watches, ranks activity windows, formats location-local values and exports CSV.

## Offline and PWA behavior

The service worker precaches the application shell and provides a network-first navigation fallback to `offline.html`. The query cache can display previously fetched weather while offline; forecasts are not synthesized or presented as live. API requests are not cached by the service worker. Browser notifications are emitted only while the dashboard is open and permission is granted.

## Bundle and accessibility

Pages, charts and Leaflet are code-split. Shared UI uses semantic sections, labels, keyboard-operable search suggestions, visible focus styles, skip navigation and responsive desktop/mobile navigation. Motion is limited to small state indicators and respects reduced-motion preferences.

## Known scope boundaries

- Weather and pollution are model outputs, not station readings or official alerts.
- AQI is the U.S. AQI scale; local jurisdiction scales may differ.
- Future travel weather is available only within the provider forecast horizon; prior dates use the archive API and do not include precipitation probability.
- Browser notification checks are foreground-only; no push notification server or background scheduling is used.
- Leaflet uses standard OpenStreetMap tiles; high-volume production use requires a suitable tile provider and compliance with its usage policy.
