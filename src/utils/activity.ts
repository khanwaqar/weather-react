import type { ActivityOption, ActivityWindow, AirQualitySnapshot, HourlyForecast } from '../types/weather'

export const ACTIVITY_OPTIONS: ActivityOption[] = [
  { id: 'walking', label: 'Walking', description: 'A comfortable outdoor walk', minTemperature: 5, maxTemperature: 34, maxWind: 35, maxPrecipitationProbability: 45, maxAqi: 150 },
  { id: 'jogging', label: 'Jogging', description: 'A run or jog outdoors', minTemperature: 7, maxTemperature: 29, maxWind: 28, maxPrecipitationProbability: 30, maxAqi: 100 },
  { id: 'cycling', label: 'Cycling', description: 'A recreational bike ride', minTemperature: 8, maxTemperature: 32, maxWind: 24, maxPrecipitationProbability: 30, maxAqi: 100 },
  { id: 'hiking', label: 'Hiking', description: 'A daylight trail outing', minTemperature: 4, maxTemperature: 28, maxWind: 30, maxPrecipitationProbability: 25, maxAqi: 100 },
  { id: 'photography', label: 'Outdoor photography', description: 'Time outside for a photo walk', minTemperature: 0, maxTemperature: 36, maxWind: 40, maxPrecipitationProbability: 45, maxAqi: 150 },
  { id: 'outdoor-event', label: 'Outdoor event', description: 'An event planned outside', minTemperature: 8, maxTemperature: 32, maxWind: 25, maxPrecipitationProbability: 20, maxAqi: 100 },
  { id: 'laundry', label: 'Drying clothes', description: 'Line-drying laundry outside', minTemperature: 8, maxTemperature: 40, maxWind: 30, maxPrecipitationProbability: 15, maxAqi: 100 },
]

export function scoreActivityHour(
  hour: HourlyForecast,
  activity: ActivityOption,
  aqi: number | null,
): ActivityWindow {
  const reasons: string[] = []
  let score = 100
  if (hour.temperature < activity.minTemperature) { score -= 25; reasons.push('Cooler than the preferred range') }
  if (hour.temperature > activity.maxTemperature) { score -= 25; reasons.push('Warmer than the preferred range') }
  if (hour.windSpeed > activity.maxWind) { score -= Math.min(35, (hour.windSpeed - activity.maxWind) * 1.4); reasons.push('Wind may make this less comfortable') }
  if (hour.precipitationProbability > activity.maxPrecipitationProbability) { score -= Math.min(55, (hour.precipitationProbability - activity.maxPrecipitationProbability) * 1.1); reasons.push('Rain is possible') }
  if (aqi !== null && aqi > activity.maxAqi) { score -= Math.min(50, (aqi - activity.maxAqi) * 0.4); reasons.push('Modelled AQI is above your selected activity threshold') }
  if (reasons.length === 0) reasons.push('Forecast conditions are within your selected ranges')

  const normalized = Math.max(0, Math.round(score))
  return {
    hour,
    score: normalized,
    rating: normalized >= 75 ? 'Good conditions' : normalized >= 45 ? 'Some considerations' : 'Less suitable',
    reasons,
  }
}

export function rankActivityWindows(hours: HourlyForecast[], activity: ActivityOption, airQuality?: AirQualitySnapshot | null): ActivityWindow[] {
  return hours.slice(0, 24)
    .filter((hour) => hour.isDay)
    .map((hour) => {
      const hourTime = new Date(hour.time).getTime()
      const nearestAqi = airQuality?.hourly
        .filter((point) => point.usAqi !== null)
        .reduce<{ distance: number; value: number } | null>((closest, point) => {
          const distance = Math.abs(new Date(point.time).getTime() - hourTime)
          return !closest || distance < closest.distance ? { distance, value: point.usAqi as number } : closest
        }, null)?.value ?? airQuality?.current.usAqi ?? null
      return scoreActivityHour(hour, activity, nearestAqi)
    })
    .sort((a, b) => b.score - a.score)
}
