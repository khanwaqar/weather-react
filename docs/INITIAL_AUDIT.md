# SkyPulse modernization — initial repository audit

Date: 2026-12-16

## Repository and Git state

- Repository: `git@github.com:khanwaqar/weather-react.git`
- Initial branch: `main`, tracking `origin/main`
- Initial commit: `e7c8c4a` (`title and icon changed`)
- Working tree was clean before baseline checks.
- The requested development branch is `feature/skypulse-modernization`.
- `npm ci` was used from the existing npm lockfile. The repository also contains a Yarn lockfile; it was restored after the baseline tooling altered it. npm remains the single package manager for the modernization.

## Existing implementation

- Create React App 5, React 18, plain JavaScript, React Select AsyncPaginate and React Accessible Accordion.
- `src/App.js` makes separate OpenWeatherMap current and 5-day forecast requests after selecting a city.
- `src/component/search/search.js` uses GeoDB City/RapidAPI search, restricted to cities with population of at least one million.
- Current weather and forecast presentation use hand-written components and broad global styles. There are duplicate current-weather implementations; `src/component/CurrentWeather.js` is a legacy standalone component and is not imported by the current app.
- The forecast component mutates API response data with `splice`, and calculates weekday labels independently of the forecast timezone.
- Requests have no consistent timeout, cancellation, retry, stale-data or user-facing error state. API response status and shape are not consistently validated.
- The interface has no location persistence, units, theme controls, comparison, AQI, activity/travel planning, history explorer, or interactive map.
- `src/App.test.js` is the untouched Create React App example test and asserts the removed “Learn React” link.

## Credentials and security findings

- `src/api.js` contains hard-coded OpenWeatherMap and RapidAPI GeoDB credentials.
- The unused legacy `src/component/CurrentWeather.js` duplicates the hard-coded OpenWeatherMap credential.
- The tracked `build/` directory contains generated bundles and source maps produced from that implementation. Those generated artifacts also include the application bundle and are not a safe place for secrets.
- Credential values are intentionally not copied into this audit. Because the values have been committed, removing them from the new source does not revoke them or erase Git history. Revoke/rotate both provider credentials in their provider accounts. SkyPulse will use keyless Open-Meteo APIs and no longer depend on those credentials.
- No `.env` file was present in the checked-out repository.

## Baseline verification

- `npm run build`: passed, with existing warnings for unused accordion imports and outdated Browserslist data.
- `CI=true npm test -- --watchAll=false --runInBand`: failed because the starter test still searches for “Learn React”, which the app no longer renders.
- `npm ci` reported 135 dependency vulnerabilities in the legacy CRA dependency tree (9 low, 78 moderate, 41 high, 7 critical). Dependencies will be replaced with the SkyPulse stack and re-audited.
- Open-Meteo forecast and air-quality endpoints returned HTTP 200 in a live request. `curl` returned HTTP 200 for Open-Meteo geocoding; Node's baseline fetch timed out to that endpoint in this environment, so browser-side geocoding must be verified in the running app.

## Existing Vercel deployment

- Existing Vercel project: `weather-react`
- Production URL: `https://weather-react-wine.vercel.app/`
- Project is connected to `khanwaqar/weather-react`, with production branch `main`, Node `18.x`, and Create React App framework detection.
- The modernization will use Vite and require a Vercel Node runtime compatible with the selected Vite version. Existing production remains unchanged until the feature branch passes checks and preview verification.
