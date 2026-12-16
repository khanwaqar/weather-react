import { describe, expect, it } from 'vitest'
import { describeUsAqi } from './airQuality'
import { formatTemperature, formatNumber } from './format'
import { describeWeather } from './weatherCodes'

describe('weather descriptions', () => {
  it.each([
    [0, 'Clear sky', 'clear'],
    [61, 'Light rain', 'rain'],
    [95, 'Thunderstorm', 'storm'],
  ] as const)('maps WMO code %i', (code, label, kind) => {
    expect(describeWeather(code)).toMatchObject({ label, kind })
  })

  it('handles codes not recognized by the app', () => {
    expect(describeWeather(999)).toMatchObject({ label: 'Conditions unavailable', kind: 'unknown' })
  })
})

describe('U.S. air quality categories', () => {
  it.each([
    [0, 'Good'],
    [50, 'Good'],
    [51, 'Moderate'],
    [100, 'Moderate'],
    [101, 'Unhealthy for sensitive groups'],
    [151, 'Unhealthy'],
    [201, 'Very unhealthy'],
    [301, 'Hazardous'],
  ] as const)('classifies AQI %i', (value, level) => {
    expect(describeUsAqi(value)?.level).toBe(level)
  })

  it('does not classify unavailable or invalid values', () => {
    expect(describeUsAqi(null)).toBeNull()
    expect(describeUsAqi(Number.NaN)).toBeNull()
  })
})

describe('unit formatting', () => {
  it('formats metric and imperial temperatures', () => {
    expect(formatTemperature(21, 'celsius')).toBe('21°C')
    expect(formatTemperature(70, 'fahrenheit')).toBe('70°F')
  })

  it('shows missing values without rendering NaN', () => {
    expect(formatNumber(null)).toBe('—')
  })
})
