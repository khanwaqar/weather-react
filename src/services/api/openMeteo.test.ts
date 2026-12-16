import { afterEach, describe, expect, it, vi } from 'vitest'
import { fetchWeather } from './openMeteo'
import type { Location, WeatherUnits } from '../../types/weather'

const location: Location = {
  id: 'city-1', name: 'Reykjavik', country: 'Iceland', countryCode: 'IS',
  latitude: 64.1466, longitude: -21.9426, timezone: 'Atlantic/Reykjavik',
}
const units: WeatherUnits = { temperature: 'celsius', wind: 'kmh', precipitation: 'mm' }

afterEach(() => vi.unstubAllGlobals())

describe('Open-Meteo forecast adapter', () => {
  it('maps the provider payload into the application model and sends units', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({
      timezone: 'Atlantic/Reykjavik',
      current: {
        time: '2026-12-16T12:00', temperature_2m: 4.4, apparent_temperature: 1.2,
        relative_humidity_2m: 80, is_day: 1, precipitation: 0, rain: 0, showers: 0,
        snowfall: 0, weather_code: 3, cloud_cover: 75, pressure_msl: 1011,
        visibility: 10000, wind_speed_10m: 12, wind_direction_10m: 240, wind_gusts_10m: 18,
      },
      hourly: { time: ['2026-12-16T12:00'], temperature_2m: [4.4], apparent_temperature: [1.2], precipitation_probability: [20], precipitation: [0], relative_humidity_2m: [80], wind_speed_10m: [12], weather_code: [3], is_day: [1] },
      daily: { time: ['2026-12-16'], weather_code: [3], temperature_2m_max: [6], temperature_2m_min: [1], sunrise: ['2026-12-16T11:00'], sunset: ['2026-12-16T15:00'], uv_index_max: [0.2], precipitation_probability_max: [30], precipitation_sum: [1], wind_speed_10m_max: [19] },
    }), { status: 200, headers: { 'Content-Type': 'application/json' } }))
    vi.stubGlobal('fetch', fetchMock)

    const result = await fetchWeather(location, units)

    expect(result.location).toEqual(location)
    expect(result.current).toMatchObject({ temperature: 4.4, weatherCode: 3, visibility: 10000, isDay: true })
    expect(result.hourly[0]).toMatchObject({ temperature: 4.4, precipitationProbability: 20 })
    expect(result.daily[0]).toMatchObject({ date: '2026-12-16', min: 1, max: 6 })
    const requestUrl = new URL(fetchMock.mock.calls[0][0] as string)
    expect(requestUrl.searchParams.get('temperature_unit')).toBe('celsius')
    expect(requestUrl.searchParams.get('wind_speed_unit')).toBe('kmh')
  })

  it('returns a useful error when the provider rejects the request', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('', { status: 429 })))
    await expect(fetchWeather(location, units)).rejects.toThrow('weather service is busy')
  })
})
