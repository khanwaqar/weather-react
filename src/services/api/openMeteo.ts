import type {
  AirQualitySnapshot,
  DailyForecast,
  HistoricalDay,
  Location,
  TripDayWeather,
  WeatherUnits,
  WeatherSnapshot,
} from '../../types/weather'

const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search'
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast'
const AIR_QUALITY_URL = 'https://air-quality-api.open-meteo.com/v1/air-quality'
const ARCHIVE_URL = 'https://archive-api.open-meteo.com/v1/archive'

export class WeatherServiceError extends Error {
  constructor(message: string, public readonly status?: number) {
    super(message)
    this.name = 'WeatherServiceError'
  }
}

async function requestJson<T>(url: URL, signal?: AbortSignal): Promise<T> {
  const timeout = AbortSignal.timeout(15_000)
  const requestSignal = signal ? AbortSignal.any([signal, timeout]) : timeout
  let response: Response
  try {
    response = await fetch(url, { signal: requestSignal, headers: { Accept: 'application/json' } })
  } catch (error) {
    if (signal?.aborted) throw error
    if (error instanceof DOMException && error.name === 'TimeoutError') {
      throw new WeatherServiceError('The weather service took too long to respond. Try again.')
    }
    throw new WeatherServiceError('Weather data is temporarily unavailable. Check your connection and try again.')
  }

  if (!response.ok) {
    throw new WeatherServiceError(
      response.status === 429
        ? 'The weather service is busy. Please wait a moment and try again.'
        : 'The weather service could not complete this request. Try again shortly.',
      response.status,
    )
  }

  const payload = await response.json() as T & { error?: boolean; reason?: string }
  if (payload.error) throw new WeatherServiceError(payload.reason || 'The weather service returned an error.')
  return payload
}

interface GeocodingResponse {
  results?: Array<{
    id: number
    name: string
    admin1?: string
    country?: string
    country_code?: string
    latitude: number
    longitude: number
    timezone?: string
  }>
}

export async function searchLocations(query: string, signal?: AbortSignal): Promise<Location[]> {
  const url = new URL(GEOCODING_URL)
  url.search = new URLSearchParams({ name: query, count: '8', language: 'en', format: 'json' }).toString()
  const data = await requestJson<GeocodingResponse>(url, signal)
  return (data.results || [])
    .filter((place) => Number.isFinite(place.latitude) && Number.isFinite(place.longitude))
    .map((place) => ({
      id: `city-${place.id}`,
      name: place.name,
      admin1: place.admin1,
      country: place.country || '',
      countryCode: place.country_code || '',
      latitude: place.latitude,
      longitude: place.longitude,
      timezone: place.timezone,
    }))
}

interface ForecastResponse {
  timezone: string
  current: Record<string, string | number | null>
  hourly: Record<string, Array<string | number | null>>
  daily: Record<string, Array<string | number | null>>
}

const valueAt = (source: Record<string, Array<string | number | null>>, key: string, index: number, fallback = 0): number => {
  const value = source[key]?.[index]
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback
}

export async function fetchWeather(
  location: Location,
  units: WeatherUnits,
  signal?: AbortSignal,
): Promise<WeatherSnapshot> {
  const url = new URL(FORECAST_URL)
  url.search = new URLSearchParams({
    latitude: String(location.latitude),
    longitude: String(location.longitude),
    current: [
      'temperature_2m', 'relative_humidity_2m', 'apparent_temperature', 'is_day', 'precipitation',
      'rain', 'showers', 'snowfall', 'weather_code', 'cloud_cover', 'pressure_msl', 'visibility',
      'wind_speed_10m', 'wind_direction_10m', 'wind_gusts_10m',
    ].join(','),
    hourly: [
      'temperature_2m', 'apparent_temperature', 'precipitation_probability', 'precipitation',
      'relative_humidity_2m', 'wind_speed_10m', 'weather_code', 'is_day',
    ].join(','),
    daily: [
      'weather_code', 'temperature_2m_max', 'temperature_2m_min', 'sunrise', 'sunset', 'uv_index_max',
      'precipitation_probability_max', 'precipitation_sum', 'wind_speed_10m_max',
    ].join(','),
    timezone: 'auto',
    forecast_days: '14',
    temperature_unit: units.temperature,
    wind_speed_unit: units.wind,
    precipitation_unit: units.precipitation,
  }).toString()

  const data = await requestJson<ForecastResponse>(url, signal)
  if (!data.current?.time || !Array.isArray(data.hourly?.time) || !Array.isArray(data.daily?.time)) {
    throw new WeatherServiceError('The weather service returned incomplete forecast data.')
  }

  const current = data.current
  const hourly: WeatherSnapshot['hourly'] = data.hourly.time.map((time, index) => ({
    time: String(time),
    temperature: valueAt(data.hourly, 'temperature_2m', index),
    apparentTemperature: valueAt(data.hourly, 'apparent_temperature', index),
    precipitationProbability: valueAt(data.hourly, 'precipitation_probability', index),
    precipitation: valueAt(data.hourly, 'precipitation', index),
    humidity: valueAt(data.hourly, 'relative_humidity_2m', index),
    windSpeed: valueAt(data.hourly, 'wind_speed_10m', index),
    weatherCode: valueAt(data.hourly, 'weather_code', index),
    isDay: valueAt(data.hourly, 'is_day', index) === 1,
  }))

  const daily: DailyForecast[] = data.daily.time.map((date, index) => ({
    date: String(date),
    weatherCode: valueAt(data.daily, 'weather_code', index),
    min: valueAt(data.daily, 'temperature_2m_min', index),
    max: valueAt(data.daily, 'temperature_2m_max', index),
    sunrise: String(data.daily.sunrise?.[index] || ''),
    sunset: String(data.daily.sunset?.[index] || ''),
    uvIndexMax: valueAt(data.daily, 'uv_index_max', index),
    precipitationProbabilityMax: valueAt(data.daily, 'precipitation_probability_max', index),
    precipitationSum: valueAt(data.daily, 'precipitation_sum', index),
    windSpeedMax: valueAt(data.daily, 'wind_speed_10m_max', index),
  }))

  return {
    location,
    timezone: data.timezone || location.timezone || 'UTC',
    fetchedAt: new Date().toISOString(),
    source: 'Open-Meteo forecast model',
    current: {
      time: String(current.time),
      temperature: Number(current.temperature_2m) || 0,
      apparentTemperature: Number(current.apparent_temperature) || 0,
      humidity: Number(current.relative_humidity_2m) || 0,
      isDay: Number(current.is_day) === 1,
      precipitation: Number(current.precipitation) || 0,
      rain: Number(current.rain) || 0,
      showers: Number(current.showers) || 0,
      snowfall: Number(current.snowfall) || 0,
      weatherCode: Number(current.weather_code) || 0,
      cloudCover: Number(current.cloud_cover) || 0,
      pressure: Number(current.pressure_msl) || 0,
      visibility: typeof current.visibility === 'number' ? current.visibility : null,
      windSpeed: Number(current.wind_speed_10m) || 0,
      windDirection: Number(current.wind_direction_10m) || 0,
      windGusts: Number(current.wind_gusts_10m) || 0,
    },
    hourly,
    daily,
  }
}

interface AirQualityResponse {
  timezone: string
  current: Record<string, string | number | null>
  hourly: Record<string, Array<string | number | null>>
}

function optionalNumber(value: string | number | null | undefined): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null
}

export async function fetchAirQuality(location: Location, signal?: AbortSignal): Promise<AirQualitySnapshot> {
  const url = new URL(AIR_QUALITY_URL)
  url.search = new URLSearchParams({
    latitude: String(location.latitude),
    longitude: String(location.longitude),
    current: 'us_aqi,pm2_5,pm10,carbon_monoxide,nitrogen_dioxide,ozone,sulphur_dioxide',
    hourly: 'us_aqi,pm2_5,pm10',
    timezone: 'auto',
    forecast_days: '3',
  }).toString()
  const data = await requestJson<AirQualityResponse>(url, signal)
  const current = data.current || {}
  const hourly = data.hourly || {}

  return {
    location,
    timezone: data.timezone || location.timezone || 'UTC',
    fetchedAt: new Date().toISOString(),
    source: 'Open-Meteo Air Quality model',
    observationType: 'modelled estimate',
    current: {
      time: String(current.time || ''),
      usAqi: optionalNumber(current.us_aqi),
      pm25: optionalNumber(current.pm2_5),
      pm10: optionalNumber(current.pm10),
      carbonMonoxide: optionalNumber(current.carbon_monoxide),
      nitrogenDioxide: optionalNumber(current.nitrogen_dioxide),
      ozone: optionalNumber(current.ozone),
      sulfurDioxide: optionalNumber(current.sulphur_dioxide),
    },
    hourly: (hourly.time || []).map((time, index) => ({
      time: String(time),
      usAqi: optionalNumber(hourly.us_aqi?.[index]),
      pm25: optionalNumber(hourly.pm2_5?.[index]),
      pm10: optionalNumber(hourly.pm10?.[index]),
    })),
  }
}

interface ArchiveResponse {
  daily?: Record<string, Array<string | number | null>>
}

export async function fetchHistoricalWeather(
  location: Location,
  startDate: string,
  endDate: string,
  units: WeatherUnits,
  signal?: AbortSignal,
): Promise<HistoricalDay[]> {
  const url = new URL(ARCHIVE_URL)
  url.search = new URLSearchParams({
    latitude: String(location.latitude),
    longitude: String(location.longitude),
    start_date: startDate,
    end_date: endDate,
    daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max',
    timezone: 'auto',
    temperature_unit: units.temperature,
    wind_speed_unit: units.wind,
    precipitation_unit: units.precipitation,
  }).toString()
  const data = await requestJson<ArchiveResponse>(url, signal)
  const daily = data.daily
  if (!Array.isArray(daily?.time)) throw new WeatherServiceError('Historical weather is not available for this date range.')
  return daily.time.map((date, index) => ({
    date: String(date),
    weatherCode: valueAt(daily, 'weather_code', index),
    min: valueAt(daily, 'temperature_2m_min', index),
    max: valueAt(daily, 'temperature_2m_max', index),
    precipitation: valueAt(daily, 'precipitation_sum', index),
    windSpeedMax: valueAt(daily, 'wind_speed_10m_max', index),
  }))
}

function calendarDateInTimezone(date: Date, timezone: string): string {
  const parts = new Intl.DateTimeFormat('en', { timeZone: timezone, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(date)
  const part = (type: string) => parts.find((item) => item.type === type)?.value || ''
  return `${part('year')}-${part('month')}-${part('day')}`
}

export async function fetchWeatherForDate(
  location: Location,
  date: string,
  units: WeatherUnits,
  signal?: AbortSignal,
): Promise<TripDayWeather> {
  const timezone = location.timezone || 'UTC'
  const today = calendarDateInTimezone(new Date(), timezone)
  if (date < today) {
    const [day] = await fetchHistoricalWeather(location, date, date, units, signal)
    if (!day) throw new WeatherServiceError('Historical weather is not available for this date.')
    return {
      location,
      date: day.date,
      timezone,
      weatherCode: day.weatherCode,
      min: day.min,
      max: day.max,
      precipitationProbabilityMax: null,
      precipitation: day.precipitation,
      windSpeedMax: day.windSpeedMax,
      source: 'historical archive',
    }
  }

  const maxDate = new Date(`${today}T12:00:00Z`)
  maxDate.setUTCDate(maxDate.getUTCDate() + 13)
  const maxForecastDate = maxDate.toISOString().slice(0, 10)
  if (date > maxForecastDate) throw new WeatherServiceError(`Forecasts are currently available through ${maxForecastDate} for this city.`)

  const forecast = await fetchWeather(location, units, signal)
  const day = forecast.daily.find((item) => item.date === date)
  if (!day) throw new WeatherServiceError('Forecast data for this travel date is not available yet.')
  return {
    location,
    date: day.date,
    timezone: forecast.timezone,
    weatherCode: day.weatherCode,
    min: day.min,
    max: day.max,
    precipitationProbabilityMax: day.precipitationProbabilityMax,
    precipitation: day.precipitationSum,
    windSpeedMax: day.windSpeedMax,
    source: 'forecast',
  }
}
