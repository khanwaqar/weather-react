# Testing

## Automated checks

```sh
npm run lint
npm test
npm run typecheck
npm run build
npm run test:e2e
```

Vitest tests cover WMO condition mapping, U.S. AQI boundary categories, unit formatting and the Open-Meteo forecast adapter's normalization/error handling. Playwright runs the built application in Chromium and stubs provider responses for deterministic UI verification.

## E2E prerequisites

```sh
npm ci
npx playwright install chromium
npm run test:e2e
```

The Playwright config starts Vite on `127.0.0.1:5173`. Provider endpoints are mocked by the browser test; no network access or API keys are required for this suite.

## Manual smoke test

1. Open the dashboard and verify forecast and AQI render with the selected city/timezone.
2. Search and select a second city, save it, refresh, then select it from saved places.
3. Change units/theme and confirm values and appearance update and persist after reload.
4. Open comparison, air-quality, activity, travel, history, map and settings routes.
5. Try history/trip dates within provider availability and export CSV.
6. Verify keyboard operation for city suggestions and narrow-screen navigation.
7. Disconnect the network after a successful visit and confirm the shell and cached values are identified as saved/offline.

## Visual review and screenshots

Capture desktop and mobile screenshots using a production preview build. Review layout, contrast, focus states, map attribution, browser console/network errors and no-data/error states before deployment. Generated release screenshots belong in `docs/screenshots/`.
