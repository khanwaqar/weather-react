# Deployment

## Vercel preview and production

The app is a static Vite site; there are no server functions or environment secrets. `vercel.json` sets the build/output commands, SPA route fallback and safe cache headers for the service worker. Node.js 22.12+ is declared in `package.json`; keep the Vercel project runtime on a supported Node 22+ release.

1. Connect the GitHub repository to Vercel with `main` as the production branch.
2. Configure install command `npm ci`, build command `npm run build`, output directory `dist`.
3. Deploy the feature branch as a preview first; verify its generated URL and Vercel build logs.
4. Smoke-test routes directly (including refresh), manifest/icons, service worker, PWA install, responsive views and provider requests.
5. Promote through the normal GitHub production-branch workflow after review. Keep production environment credentials empty: none are needed.

The SPA rewrite is required for direct navigation to `/compare`, `/history`, and other client-side routes. The service worker is served with revalidation headers so a new release can replace the cached shell.

The existing `weather-react` Vercel project now uses the Vite preset, Node.js 22.x, `npm ci`, `npm run build` and `dist`. A preview was deployed and smoke-tested at [weather-react-ilvr4vkql-khanwaqars-projects.vercel.app](https://weather-react-ilvr4vkql-khanwaqars-projects.vercel.app). The production branch remains `main` and production traffic was not promoted.

## Local production preview

```sh
npm ci
npm run build
npm run preview
```

Vite serves the production output at `http://127.0.0.1:4173` by default.

## Release checklist

- [ ] `npm ci`, lint, unit tests, typecheck, production build and Playwright pass.
- [ ] `npm audit` reports no known vulnerabilities.
- [ ] Check desktop/mobile screenshots, all direct routes, dark/light themes and empty/error states.
- [ ] Verify manifest icons and service worker install/update; validate offline shell and cached forecast labels.
- [ ] Confirm map/provider attribution, no exposed API keys, and no browser console errors.
- [ ] Rotate the historical third-party keys identified in `INITIAL_AUDIT.md`; never reintroduce them.
- [ ] Confirm Vercel preview and deployment branch before production promotion.
