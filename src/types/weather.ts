export type TemperatureUnit = 'celsius' | 'fahrenheit'
export type WindSpeedUnit = 'kmh' | 'mph' | 'ms'
export type PrecipitationUnit = 'mm' | 'inch'
export type TimeFormat = '12h' | '24h'
export type ThemePreference = 'system' | 'light' | 'dark'

export interface WeatherUnits {
  temperature: TemperatureUnit
  wind: WindSpeedUnit
  precipitation: PrecipitationUnit
}

export interface Location {
  id: string
  name: string
  admin1?: string
  country: string
  countryCode: string
  latitude: number
  longitude: number
  timezone?: string
  isCurrent?: boolean
}

export interface CurrentWeather {
  time: string
  temperature: number
  apparentTemperature: number
  humidity: number
  isDay: boolean
  precipitation: number
  rain: number
  showers: number
  snowfall: number
  weatherCode: number
  cloudCover: number
  pressure: number
  visibility: number | null
  windSpeed: number
  windDirection: number
  windGusts: number
}

export interface HourlyForecast {
  time: string
  temperature: number
  apparentTemperature: number
  precipitationProbability: number
  precipitation: number
  humidity: number
  windSpeed: number
  weatherCode: number
  isDay: boolean
}

export interface DailyForecast {
  date: string
  weatherCode: number
  min: number
  max: number
  sunrise: string
  sunset: string
  uvIndexMax: number
  precipitationProbabilityMax: number
  precipitationSum: number
  windSpeedMax: number
}

export interface WeatherSnapshot {
  location: Location
  timezone: string
  fetchedAt: string
  current: CurrentWeather
  hourly: HourlyForecast[]
  daily: DailyForecast[]
  source: 'Open-Meteo forecast model'
}

export interface AirQualityHour {
  time: string
  usAqi: number | null
  pm25: number | null
  pm10: number | null
}

export interface AirQualitySnapshot {
  location: Location
  timezone: string
  fetchedAt: string
  current: {
    time: string
    usAqi: number | null
    pm25: number | null
    pm10: number | null
    carbonMonoxide: number | null
    nitrogenDioxide: number | null
    ozone: number | null
    sulfurDioxide: number | null
  }
  hourly: AirQualityHour[]
  source: 'Open-Meteo Air Quality model'
  observationType: 'modelled estimate'
}

export interface HistoricalDay {
  date: string
  weatherCode: number
  min: number
  max: number
  precipitation: number
  windSpeedMax: number
}

export interface TripDayWeather {
  location: Location
  date: string
  timezone: string
  weatherCode: number
  min: number
  max: number
  precipitationProbabilityMax: number | null
  precipitation: number
  windSpeedMax: number
  source: 'forecast' | 'historical archive'
}

export interface ActivityOption {
  id: 'walking' | 'jogging' | 'cycling' | 'hiking' | 'photography' | 'outdoor-event' | 'laundry'
  label: string
  description: string
  minTemperature: number
  maxTemperature: number
  maxWind: number
  maxPrecipitationProbability: number
  maxAqi: number
}

export interface ActivityWindow {
  hour: HourlyForecast
  score: number
  rating: 'Good conditions' | 'Some considerations' | 'Less suitable'
  reasons: string[]
}

export interface AlertPreferences {
  rainProbability: number | null
  highTemperature: number | null
  lowTemperature: number | null
  windSpeed: number | null
  usAqi: number | null
  browserNotifications: boolean
}
