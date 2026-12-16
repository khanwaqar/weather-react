# SkyPulse

SkyPulse is a responsive weather intelligence dashboard for checking current conditions, exploring air quality, comparing cities, planning outdoor activities and travel, and reviewing historical weather. Forecast and air-quality values are modelled estimates from Open-Meteo, not official warnings.

## Product features

- Live conditions, 24-hour outlook, 14-day forecast, temperature chart and sunrise/sunset
- City search, saved places, recent locations and optional device geolocation
- U.S. AQI categories with pollutant detail and hourly trends
- Side-by-side comparisons for up to four cities
- Weather map with OpenStreetMap tiles and attribution
- Activity suitability ranking, date-specific trip weather, and historical archive lookup
- Configurable local weather-watch thresholds and browser notifications while the app is open
- Celsius/Fahrenheit, wind and precipitation units, 12/24-hour time, light/dark themes
- Offline app shell, persisted weather cache, installable PWA manifest and CSV exports

## Run locally

Requirements: Node.js 22.12 or newer and npm.

```sh
npm ci
npm run dev
```

Vite prints the local URL (normally `http://localhost:5173`). No API keys or `.env` file are required. Open-Meteo endpoints are called directly from the browser.

## Quality checks

```sh
npm run lint       # ESLint
npm test           # Vitest unit and service-adapter tests
npm run typecheck  # TypeScript
npm run build      # production build (includes typecheck)
npm run test:e2e   # Playwright browser tests
```

Playwright requires its Chromium browser (`npx playwright install chromium`). See [docs/TESTING.md](docs/TESTING.md).

## Routes

| Route | Purpose |
| --- | --- |
| `/` | Weather dashboard |
| `/compare` | Compare up to four cities |
| `/air-quality` | AQI and pollutant detail |
| `/planner` | Outdoor activity windows |
| `/travel` | Weather for a selected trip date |
| `/history` | Historical daily weather and CSV export |
| `/map` | Interactive city weather map |
| `/settings` | Units, theme, weather watch, privacy and install |

## Architecture and deployment

- React 19 + TypeScript + Vite 7, with React Router, TanStack Query, Zustand, Tailwind CSS 4, Recharts and Leaflet.
- Provider payloads are normalized in `src/services/api/openMeteo.ts`; typed domain models live in `src/types/weather.ts`.
- TanStack Query handles request lifecycle and cache; Zustand persists preferences and locations locally. Query cache persistence supports returning offline visits.
- Route chunks are lazy-loaded, while charting and map libraries are split from the main bundle.

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md), [docs/API_INTEGRATION.md](docs/API_INTEGRATION.md) and [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) for details.

### Screenshots

Desktop dashboard:

![SkyPulse desktop dashboard](docs/screenshots/skypulse-desktop.png)

Mobile dashboard:

![SkyPulse mobile dashboard](docs/screenshots/skypulse-mobile.png)

## Data, privacy and attribution

SkyPulse does not require an account or API key. Favorites, recent city choices, unit/theme settings and cached query data are stored in this browser. Device location is requested only when the user chooses “Use my current location”; it is used for the forecast session and is excluded from saved location persistence. Weather and air-quality requests go to Open-Meteo. Map tiles are served by OpenStreetMap tile infrastructure and retain visible attribution. Browser notifications are optional and checked only while the application is open.

Open-Meteo provides weather and air-quality model estimates; availability, coverage, update cadence and forecast skill vary by location. Historical data is supplied by its archive API. These estimates do not replace official local weather alerts, public-health guidance or emergency services.

## License and credits

This project is a portfolio application. Review provider and map-tile terms before operating a high-traffic public deployment. See [docs/API_INTEGRATION.md](docs/API_INTEGRATION.md) for sources and attribution.
