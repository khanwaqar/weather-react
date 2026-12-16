# Changelog

## Unreleased — SkyPulse modernization

- Replaced the legacy Create React App foundation with Vite, React 19 and strict TypeScript.
- Added Open-Meteo geocoding, current/hourly/daily weather, air quality and historical/travel-date data services.
- Added dashboard, saved city search, comparison, AQI, activity planner, travel planner, history, map and settings routes.
- Added locally persisted preferences, cached forecasts, offline app shell, PWA manifest and notification thresholds.
- Added accessible responsive UI, charts, CSV exports, automated checks, documentation and deployment configuration.
- Removed legacy tracked build artifacts and credential-bearing source files. Previously committed provider credentials require provider-side rotation; see the initial audit.
