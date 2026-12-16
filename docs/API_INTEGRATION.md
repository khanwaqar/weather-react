# API integration and attribution

SkyPulse makes unauthenticated, client-side HTTPS requests to Open-Meteo. No API key is embedded in the client.

## Endpoints

| Capability | Endpoint | Data |
| --- | --- | --- |
| City search | `https://geocoding-api.open-meteo.com/v1/search` | City name, administrative region, coordinates, country and timezone |
| Current and forecast | `https://api.open-meteo.com/v1/forecast` | Current conditions, hourly outlook and up to 14 daily values |
| Air quality | `https://air-quality-api.open-meteo.com/v1/air-quality` | U.S. AQI, PM2.5, PM10 and pollutant estimates |
| Historical archive | `https://archive-api.open-meteo.com/v1/archive` | Daily historical weather for selected ranges |

The adapter requests timezone-aware values and user-selected temperature, wind and precipitation units. It validates that core forecast arrays exist, maps missing optional pollutant values to `null`, handles rate limits and provider errors, supports abort signals, and applies a 15-second timeout. Query caching and retry behavior are configured in `src/app/App.tsx` and `src/hooks`.

## Attribution and interpretation

The UI identifies weather and air quality as **modelled estimates** and states that these are not official warnings or local monitoring-station observations. Open-Meteo attribution is visible in the app. Forecast model values and archive results can vary in availability and accuracy; historical archive data is not labelled as a live observation.

Map tiles use the OpenStreetMap tile service and display `© OpenStreetMap contributors` attribution through Leaflet. Follow the [OpenStreetMap tile usage policy](https://operations.osmfoundation.org/policies/tiles/) and select a commercial tile host if traffic exceeds its community service capacity.

Before broad public use, review current [Open-Meteo terms](https://open-meteo.com/en/terms) and provider availability/usage policies.

## Browser and privacy considerations

The browser directly contacts the provider domains, so users need network access and a browser that permits those HTTPS requests. There is no application server proxy. City search text is sent to the geocoding endpoint. Device coordinates are sent to weather endpoints only after the user invokes geolocation; the app does not add that location to persistent saved/recent lists. Settings and weather query cache are stored in local browser storage and can be cleared from browser settings.

No credentials, personal account data, or backend secrets are required. Provider failures are surfaced with retry actions; stale persisted forecast values are marked as saved/offline data.
