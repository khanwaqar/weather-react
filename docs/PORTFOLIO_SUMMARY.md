# Portfolio summary

## SkyPulse — Weather intelligence dashboard

Rebuilt a legacy weather interface as an installable, responsive React + TypeScript PWA. The application combines real-time model output, hourly/daily trends, air-quality indicators, multi-city comparison, outdoor activity scoring, date-based travel planning and historical data in a cohesive dashboard.

### Engineering highlights

- Replaced credential-dependent legacy API calls with a typed, keyless Open-Meteo adapter and explicit timeout, cancellation and provider-error handling.
- Modeled API responses into domain types and centralized weather-code, AQI, unit, notification and suitability logic.
- Added TanStack Query caching, local persisted preferences/location lists, offline shell and stale-data presentation.
- Built accessible keyboard-operable city search, responsive navigation, dark/light theme, chart and map views.
- Split route/chart/map bundles and added TypeScript, ESLint, Vitest, Playwright and CI checks.

### Stack

React 19 · TypeScript · Vite 7 · Tailwind CSS 4 · TanStack Query · Zustand · Recharts · Leaflet · Vitest · Playwright · Vercel

### Product considerations

All weather/air-quality values are labelled modelled estimates; no official-warning or station-observation claims are made. The browser stores preferences and cache locally. Map tiles and weather data use external public providers with visible attribution.

### Demo and proof

- Production URL: `https://weather-react-wine.vercel.app/` (existing deployment; do not assume feature-branch code is live).
- Preview deployment: [SkyPulse Vercel preview](https://weather-react-ilvr4vkql-khanwaqars-projects.vercel.app) (deployment `dpl_BkaJiYtJDL3yr5qYKrWdRXKLj1Ua`).
- Desktop/mobile screenshots: `docs/screenshots/skypulse-desktop.png` and `docs/screenshots/skypulse-mobile.png`.
