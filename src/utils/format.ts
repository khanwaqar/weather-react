import type { TimeFormat } from '../types/weather'

export function formatTemperature(value: number, unit: 'celsius' | 'fahrenheit'): string {
  return `${Math.round(value)}°${unit === 'celsius' ? 'C' : 'F'}`
}

export function formatDate(value: string | Date, timezone = 'UTC', options: Intl.DateTimeFormatOptions = {}): string {
  const isCalendarDate = typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
  const date = value instanceof Date ? value : new Date(isCalendarDate ? `${value}T12:00:00Z` : value)
  if (Number.isNaN(date.getTime())) return 'Date unavailable'
  try {
    return new Intl.DateTimeFormat('en', { timeZone: isCalendarDate ? 'UTC' : timezone, weekday: 'short', month: 'short', day: 'numeric', ...options }).format(date)
  } catch {
    return new Intl.DateTimeFormat('en', { weekday: 'short', month: 'short', day: 'numeric', ...options }).format(date)
  }
}

export function formatLocalTime(value: string, timezone = 'UTC', format: TimeFormat = '12h'): string {
  const wallTime = value.match(/^\d{4}-\d{2}-\d{2}T(\d{2}):(\d{2})$/)
  if (wallTime) {
    const hour = Number(wallTime[1])
    const minute = wallTime[2]
    if (format === '24h') return `${wallTime[1]}:${minute}`
    const suffix = hour >= 12 ? 'PM' : 'AM'
    return `${hour % 12 || 12}:${minute} ${suffix}`
  }
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  try {
    return new Intl.DateTimeFormat('en', {
      timeZone: timezone,
      hour: 'numeric',
      minute: '2-digit',
      hour12: format === '12h',
    }).format(date)
  } catch {
    return new Intl.DateTimeFormat('en', { hour: 'numeric', minute: '2-digit', hour12: format === '12h' }).format(date)
  }
}

export function formatNumber(value: number | null | undefined, maximumFractionDigits = 0): string {
  if (typeof value !== 'number' || !Number.isFinite(value)) return '—'
  return new Intl.NumberFormat('en', { maximumFractionDigits }).format(value)
}

export function dateInputValue(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}
