import { useQuery } from '@tanstack/react-query'
import { fetchHistoricalWeather, searchLocations } from '../services/api/openMeteo'
import type { Location, WeatherUnits } from '../types/weather'

export function useLocationSearch(query: string) {
  return useQuery({
    queryKey: ['locations', query.trim().toLowerCase()],
    queryFn: ({ signal }) => searchLocations(query.trim(), signal),
    enabled: query.trim().length >= 2,
    staleTime: 24 * 60 * 60 * 1000,
    gcTime: 7 * 24 * 60 * 60 * 1000,
    retry: 1,
  })
}

export function useHistoricalWeather(
  location: Location | null,
  startDate: string,
  endDate: string,
  units: WeatherUnits,
) {
  return useQuery({
    queryKey: ['historical-weather', location?.id, startDate, endDate, units],
    queryFn: ({ signal }) => {
      if (!location) throw new Error('Select a location to load historical weather.')
      return fetchHistoricalWeather(location, startDate, endDate, units, signal)
    },
    enabled: Boolean(location && startDate && endDate && startDate <= endDate),
    staleTime: 24 * 60 * 60 * 1000,
    gcTime: 7 * 24 * 60 * 60 * 1000,
    retry: 1,
    meta: { persist: location ? !location.isCurrent : false },
  })
}
