import { lazy, Suspense, useEffect, useMemo } from 'react'
import { QueryClient, defaultShouldDehydrateQuery } from '@tanstack/react-query'
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client'
import { createSyncStoragePersister } from '@tanstack/query-sync-storage-persister'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import AppShell from '../components/layout/AppShell'
import { LoadingPanel } from '../components/ui/StatePanel'
import { useCurrentLocation } from '../hooks/useCurrentLocation'
import { ISLAMABAD, useLocationStore } from '../stores/locationStore'

const DashboardPage = lazy(() => import('../pages/DashboardPage'))
const AirQualityPage = lazy(() => import('../pages/AirQualityPage'))
const ComparePage = lazy(() => import('../pages/ComparePage'))
const PlannerPage = lazy(() => import('../pages/PlannerPage'))
const TravelPage = lazy(() => import('../pages/TravelPage'))
const HistoryPage = lazy(() => import('../pages/HistoryPage'))
const MapPage = lazy(() => import('../pages/MapPage'))
const SettingsPage = lazy(() => import('../pages/SettingsPage'))
const NotFoundPage = lazy(() => import('../pages/NotFoundPage'))

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 10 * 60 * 1000,
      gcTime: 24 * 60 * 60 * 1000,
      retry: 1,
      refetchOnWindowFocus: false,
      refetchOnReconnect: true,
    },
  },
})

function InitialLocation() {
  const selectedLocation = useLocationStore((state) => state.selectedLocation)
  const setSelectedLocation = useLocationStore((state) => state.setSelectedLocation)
  const { locate } = useCurrentLocation()

  useEffect(() => {
    let cancelled = false
    if (selectedLocation) return () => { cancelled = true }

    async function resolveLocation() {
      try {
        const permission = navigator.permissions?.query
          ? await navigator.permissions.query({ name: 'geolocation' })
          : null
        if (permission?.state === 'granted') {
          const current = await locate()
          if (!cancelled && current) { setSelectedLocation(current); return }
        }
      } catch {
        // Location access is optional; use the documented default below.
      }
      if (!cancelled) setSelectedLocation(ISLAMABAD)
    }

    void resolveLocation()
    return () => { cancelled = true }
  }, [locate, selectedLocation, setSelectedLocation])

  return null
}

export default function App() {
  const persister = useMemo(() => createSyncStoragePersister({
    storage: window.localStorage,
    key: 'skypulse-query-cache-v1',
    throttleTime: 1000,
  }), [])

  useEffect(() => {
    if (import.meta.env.PROD && 'serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => undefined)
  }, [])

  return <PersistQueryClientProvider client={queryClient} persistOptions={{
    persister,
    maxAge: 24 * 60 * 60 * 1000,
    buster: 'skypulse-cache-v1',
    dehydrateOptions: { shouldDehydrateQuery: (query) => defaultShouldDehydrateQuery(query) && query.meta?.persist !== false },
  }}>
    <BrowserRouter>
      <InitialLocation />
      <Suspense fallback={<div className="page-content"><LoadingPanel label="Opening SkyPulse" /></div>}>
        <Routes>
          <Route element={<AppShell />}>
            <Route index element={<DashboardPage />} />
            <Route path="compare" element={<ComparePage />} />
            <Route path="air-quality" element={<AirQualityPage />} />
            <Route path="planner" element={<PlannerPage />} />
            <Route path="travel" element={<TravelPage />} />
            <Route path="history" element={<HistoryPage />} />
            <Route path="map" element={<MapPage />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  </PersistQueryClientProvider>
}
