import { useQuery } from '@tanstack/react-query'
import { fetchAirQuality, fetchWeather } from '../services/api/openMeteo'
import type { Location, WeatherUnits } from '../types/weather'

const WEATHER_STALE_TIME = 10 * 60 * 1000
const WEATHER_GC_TIME = 24 * 60 * 60 * 1000

export function weatherQueryOptions(location: Location, units: WeatherUnits) {
  return {
    queryKey: ['weather', location.id, location.latitude, location.longitude, units] as const,
    queryFn: ({ signal }: { signal: AbortSignal }) => fetchWeather(location, units, signal),
    staleTime: WEATHER_STALE_TIME,
    gcTime: WEATHER_GC_TIME,
    retry: 1,
    meta: { persist: !location.isCurrent },
  }
}

export function useWeather(location: Location | null, units: WeatherUnits) {
  return useQuery({
    queryKey: ['weather', location?.id, location?.latitude, location?.longitude, units],
    queryFn: ({ signal }) => {
      if (!location) throw new Error('Select a location to load weather.')
      return fetchWeather(location, units, signal)
    },
    enabled: Boolean(location),
    staleTime: WEATHER_STALE_TIME,
    gcTime: WEATHER_GC_TIME,
    retry: 1,
    meta: { persist: location ? !location.isCurrent : false },
  })
}

export function airQualityQueryOptions(location: Location) {
  return {
    queryKey: ['air-quality', location.id, location.latitude, location.longitude] as const,
    queryFn: ({ signal }: { signal: AbortSignal }) => fetchAirQuality(location, signal),
    staleTime: 30 * 60 * 1000,
    gcTime: WEATHER_GC_TIME,
    retry: 1,
    meta: { persist: !location.isCurrent },
  }
}

export function useAirQuality(location: Location | null) {
  return useQuery({
    queryKey: ['air-quality', location?.id, location?.latitude, location?.longitude],
    queryFn: ({ signal }) => {
      if (!location) throw new Error('Select a location to load air quality.')
      return fetchAirQuality(location, signal)
    },
    enabled: Boolean(location),
    staleTime: 30 * 60 * 1000,
    gcTime: WEATHER_GC_TIME,
    retry: 1,
    meta: { persist: location ? !location.isCurrent : false },
  })
}
