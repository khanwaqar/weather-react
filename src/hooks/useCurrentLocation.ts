import { useCallback, useState } from 'react'
import type { Location } from '../types/weather'

export function useCurrentLocation() {
  const [isLocating, setIsLocating] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const locate = useCallback(async (): Promise<Location | null> => {
    setError(null)
    if (!('geolocation' in navigator)) {
      setError('Location is not available in this browser.')
      return null
    }

    setIsLocating(true)
    try {
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, { enableHighAccuracy: false, timeout: 12_000, maximumAge: 10 * 60 * 1000 })
      })
      return {
        id: `gps-${position.coords.latitude.toFixed(3)}-${position.coords.longitude.toFixed(3)}`,
        name: 'Current location',
        admin1: 'Detected by your device',
        country: '',
        countryCode: '',
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        isCurrent: true,
      }
    } catch (cause) {
      const code = typeof cause === 'object' && cause !== null && 'code' in cause ? Number((cause as GeolocationPositionError).code) : 0
      setError(code === 1 ? 'Location permission was denied. You can search for a city instead.' : 'We could not get your location. Try searching for a city.')
      return null
    } finally {
      setIsLocating(false)
    }
  }, [])

  const clearError = useCallback(() => setError(null), [])
  return { locate, isLocating, error, clearError }
}
