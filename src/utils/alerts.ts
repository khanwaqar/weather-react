import type { AirQualitySnapshot, AlertPreferences, WeatherSnapshot } from '../types/weather'

export interface WeatherWatchAlert {
  key: string
  title: string
  detail: string
}

export function evaluateWeatherAlerts(weather: WeatherSnapshot, air: AirQualitySnapshot | undefined, preferences: AlertPreferences): WeatherWatchAlert[] {
  const alerts: WeatherWatchAlert[] = []
  const nextHours = weather.hourly.slice(0, 6)

  if (preferences.rainProbability !== null) {
    const rainHour = nextHours.find((hour) => hour.precipitationProbability >= preferences.rainProbability!)
    if (rainHour) alerts.push({ key: 'rain', title: 'Rain may be on the way', detail: `Rain probability reaches ${Math.round(rainHour.precipitationProbability)}% in the next few hours.` })
  }
  if (preferences.highTemperature !== null && weather.daily[0]?.max >= preferences.highTemperature) {
    alerts.push({ key: 'high-temperature', title: 'High temperature threshold', detail: `Today’s forecast high is ${Math.round(weather.daily[0].max)}°.` })
  }
  if (preferences.lowTemperature !== null && weather.daily[0]?.min <= preferences.lowTemperature) {
    alerts.push({ key: 'low-temperature', title: 'Low temperature threshold', detail: `Today’s forecast low is ${Math.round(weather.daily[0].min)}°.` })
  }
  if (preferences.windSpeed !== null && Math.max(...nextHours.map((hour) => hour.windSpeed), 0) >= preferences.windSpeed) {
    alerts.push({ key: 'wind', title: 'Wind threshold', detail: `Forecast wind reaches ${Math.round(Math.max(...nextHours.map((hour) => hour.windSpeed)))} in your selected units.` })
  }
  if (preferences.usAqi !== null && air?.current.usAqi !== null && air?.current.usAqi !== undefined && air.current.usAqi >= preferences.usAqi) {
    alerts.push({ key: 'aqi', title: 'Air-quality threshold', detail: `Modelled U.S. AQI is ${Math.round(air.current.usAqi)}.` })
  }
  return alerts
}
