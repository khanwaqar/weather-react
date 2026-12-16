export type AqiLevel = 'Good' | 'Moderate' | 'Unhealthy for sensitive groups' | 'Unhealthy' | 'Very unhealthy' | 'Hazardous'

export interface AqiDescription {
  level: AqiLevel
  color: string
  background: string
  guidance: string
}

export function describeUsAqi(value: number | null | undefined): AqiDescription | null {
  if (typeof value !== 'number' || !Number.isFinite(value)) return null
  if (value <= 50) return { level: 'Good', color: 'var(--aqi-good)', background: 'var(--aqi-good-bg)', guidance: 'Air quality is generally satisfactory.' }
  if (value <= 100) return { level: 'Moderate', color: 'var(--aqi-moderate)', background: 'var(--aqi-moderate-bg)', guidance: 'Sensitive people may consider reducing prolonged outdoor exertion.' }
  if (value <= 150) return { level: 'Unhealthy for sensitive groups', color: 'var(--aqi-sensitive)', background: 'var(--aqi-sensitive-bg)', guidance: 'Sensitive groups may want to limit prolonged outdoor exertion.' }
  if (value <= 200) return { level: 'Unhealthy', color: 'var(--aqi-unhealthy)', background: 'var(--aqi-unhealthy-bg)', guidance: 'Consider shorter or less intense outdoor activity.' }
  if (value <= 300) return { level: 'Very unhealthy', color: 'var(--aqi-very-unhealthy)', background: 'var(--aqi-very-unhealthy-bg)', guidance: 'Consider moving strenuous activity indoors.' }
  return { level: 'Hazardous', color: 'var(--aqi-hazardous)', background: 'var(--aqi-hazardous-bg)', guidance: 'Avoid prolonged outdoor exertion and follow local public-health advice.' }
}
