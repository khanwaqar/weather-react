import { useMemo, useState } from 'react'
import { useShallow } from 'zustand/react/shallow'
import { GitCompareArrows, X } from 'lucide-react'
import { useQueries } from '@tanstack/react-query'
import { Area, AreaChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import LocationSearch from '../components/weather/LocationSearch'
import WeatherIcon from '../components/weather/WeatherIcon'
import { ErrorPanel, LoadingPanel } from '../components/ui/StatePanel'
import { weatherQueryOptions } from '../hooks/useWeather'
import { useLocationStore } from '../stores/locationStore'
import { useSettingsStore } from '../stores/settingsStore'
import { formatDate, formatNumber, formatTemperature } from '../utils/format'
import { describeWeather } from '../utils/weatherCodes'
import type { Location } from '../types/weather'

const COLORS = ['#53b8ff', '#5dd6bc', '#c4a3ff', '#ffaf78']

export default function ComparePage() {
  const current = useLocationStore((state) => state.selectedLocation)
  const [locations, setLocations] = useState<Location[]>(() => current ? [current] : [])
  const units = useSettingsStore(useShallow((state) => ({ temperature: state.temperatureUnit, wind: state.windSpeedUnit, precipitation: state.precipitationUnit })))

  const queries = useQueries({ queries: locations.map((location) => weatherQueryOptions(location, units)) })
  const chartData = useMemo(() => {
    const longest = Math.max(0, ...queries.map((query) => query.data?.daily.length || 0))
    return Array.from({ length: Math.min(longest, 7) }, (_, dayIndex) => {
      const row: Record<string, string | number | null> = { day: queries.find((query) => query.data?.daily[dayIndex])?.data?.daily[dayIndex]?.date || '' }
      queries.forEach((query, cityIndex) => { row[`city-${cityIndex}`] = query.data?.daily[dayIndex]?.max ?? null })
      return row
    })
  }, [queries])

  const addLocation = (location: Location) => {
    setLocations((existing) => existing.some((item) => item.id === location.id) || existing.length >= 4 ? existing : [...existing, location])
  }

  return <div className="section-stack">
    <div className="dashboard-heading"><div><span className="eyebrow">CITY COMPARISON</span><h1 className="page-title">Same forecast, different places.</h1><p className="page-subtitle">Compare current conditions and the next seven daily highs for two to four cities.</p></div></div>
    <section className="form-card compare-picker"><div className="panel-heading"><div><span className="eyebrow">LOCATIONS</span><h2>Select up to four cities</h2></div><span className="panel-meta">{locations.length}/4 selected</span></div>
      {locations.length < 4 && <LocationSearch compact label="Add a city to compare" onSelect={addLocation} />}
      <div className="selected-chips">{locations.map((location) => <button type="button" key={location.id} onClick={() => setLocations((list) => list.filter((item) => item.id !== location.id))} aria-label={`Remove ${location.name}`}><span>{location.name}{location.country ? `, ${location.country}` : ''}</span><X size={14} /></button>)}</div>
    </section>

    {locations.length < 2 && <div className="toast-note"><GitCompareArrows size={17} /><span>Add at least one more city to compare weather side by side.</span></div>}
    <div className="page-grid-two">
      {locations.map((location, index) => {
        const query = queries[index]
        if (query.isLoading && !query.data) return <div key={location.id} className="panel"><LoadingPanel label={`Loading ${location.name}`} /></div>
        if (query.isError && !query.data) return <div key={location.id} className="panel"><ErrorPanel message={`${location.name}: ${query.error.message}`} onRetry={() => void query.refetch()} /></div>
        const snapshot = query.data
        if (!snapshot) return null
        const weather = describeWeather(snapshot.current.weatherCode)
        return <article className="comparison-card" key={location.id} style={{ borderTop: `3px solid ${COLORS[index]}` }}>
          <div className="comparison-title"><div><span className="eyebrow">{location.country || 'CURRENT LOCATION'}</span><h2>{location.name}</h2><span className="muted">{location.admin1}</span></div><WeatherIcon code={snapshot.current.weatherCode} isDay={snapshot.current.isDay} size={35} className="hour-icon" /></div>
          <p className="comparison-temp">{formatTemperature(snapshot.current.temperature, units.temperature)}</p>
          <p className="comparison-condition">{weather.label} · Feels like {formatTemperature(snapshot.current.apparentTemperature, units.temperature)}</p>
          <div className="comparison-metrics">
            <span>Humidity<strong>{formatNumber(snapshot.current.humidity)}%</strong></span>
            <span>Wind<strong>{formatNumber(snapshot.current.windSpeed, 1)} {units.wind}</strong></span>
            <span>Rain chance<strong>{formatNumber(snapshot.daily[0]?.precipitationProbabilityMax)}%</strong></span>
            <span>Today’s range<strong>{formatTemperature(snapshot.daily[0]?.min ?? 0, units.temperature)} – {formatTemperature(snapshot.daily[0]?.max ?? 0, units.temperature)}</strong></span>
          </div>
        </article>
      })}
    </div>

    {locations.length > 1 && chartData.length > 0 && <section className="panel chart-panel"><div className="panel-heading"><div><span className="eyebrow">NEXT SEVEN DAYS</span><h2>Daily high temperatures</h2></div></div><div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><AreaChart data={chartData} margin={{ top: 10, right: 8, left: -16, bottom: 0 }}><CartesianGrid stroke="var(--chart-grid)" strokeDasharray="4 6" vertical={false} /><XAxis dataKey="day" tickFormatter={(date) => formatDate(String(date), 'UTC', { weekday: 'short' })} tick={{ fill: 'var(--muted)', fontSize: 10 }} tickLine={false} axisLine={false} /><YAxis tick={{ fill: 'var(--muted)', fontSize: 10 }} tickLine={false} axisLine={false} unit="°" width={42} /><Tooltip contentStyle={{ background: 'var(--panel)', border: '1px solid var(--border)', borderRadius: 12, color: 'var(--text)' }} /><Legend />{locations.map((location, index) => <Area key={location.id} type="monotone" dataKey={`city-${index}`} name={location.name} stroke={COLORS[index]} fill={COLORS[index]} fillOpacity={0.07} connectNulls />)}</AreaChart></ResponsiveContainer></div><p className="chart-footnote">Comparisons use Open-Meteo forecast model estimates for each selected city.</p></section>}
  </div>
}
