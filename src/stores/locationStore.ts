import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { Location } from '../types/weather'

export const ISLAMABAD: Location = {
  id: 'default-islamabad-pk',
  name: 'Islamabad',
  admin1: 'Islamabad Capital Territory',
  country: 'Pakistan',
  countryCode: 'PK',
  latitude: 33.6844,
  longitude: 73.0479,
  timezone: 'Asia/Karachi',
}

interface LocationState {
  selectedLocation: Location | null
  favorites: Location[]
  recentLocations: Location[]
  setSelectedLocation: (location: Location) => void
  toggleFavorite: (location: Location) => void
  clearRecentLocations: () => void
}

export const useLocationStore = create<LocationState>()(persist((set) => ({
  selectedLocation: null,
  favorites: [],
  recentLocations: [],
  setSelectedLocation: (location) => set((state) => ({
    selectedLocation: location,
    recentLocations: location.isCurrent
      ? state.recentLocations
      : [location, ...state.recentLocations.filter((item) => item.id !== location.id)].slice(0, 6),
  })),
  toggleFavorite: (location) => set((state) => {
    const exists = state.favorites.some((item) => item.id === location.id)
    return { favorites: exists ? state.favorites.filter((item) => item.id !== location.id) : [location, ...state.favorites].slice(0, 8) }
  }),
  clearRecentLocations: () => set({ recentLocations: [] }),
}), {
  name: 'skypulse-locations-v1',
  storage: createJSONStorage(() => localStorage),
  partialize: (state) => ({
    selectedLocation: state.selectedLocation?.isCurrent ? null : state.selectedLocation,
    favorites: state.favorites.filter((location) => !location.isCurrent),
    recentLocations: state.recentLocations.filter((location) => !location.isCurrent),
  }),
}))
