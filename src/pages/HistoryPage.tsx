import { useState } from 'react'
import { useShallow } from 'zustand/react/shallow'
import { Download, Info } from 'lucide-react'
import { Area, AreaChart, CartesianGrid, Legend, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import LocationSearch from '../components/weather/LocationSearch'
import { ErrorPanel, LoadingPanel } from '../components/ui/StatePanel'
import { useHistoricalWeather } from '../hooks/useLocationSearch'
import { useLocationStore } from '../stores/locationStore'
import { useSettingsStore } from '../stores/settingsStore'
import { dateInputValue, formatDate, formatNumber, formatTemperature } from '../utils/format'
import { downloadCsv } from '../utils/csv'

function shiftDate(date: Date, days: number): Date {
  const shifted = new Date(date)
  shifted.setDate(shifted.getDate() + days)
  return shifted
}

export default function HistoryPage() {
  const location = useLocationStore((state) => state.selectedLocation)
  const setLocation = useLocationStore((state) => state.setSelectedLocation)
  const units = useSettingsStore(useShallow((state) => ({ temperature: state.temperatureUnit, wind: state.windSpeedUnit, precipitation: state.precipitationUnit })))
  const [endDate, setEndDate] = useState(dateInputValue(shiftDate(new Date(), -1)))
  const [startDate, setStartDate] = useState(dateInputValue(shiftDate(new Date(), -7)))
  const query = useHistoricalWeather(location, startDate, endDate, units)
  const validRange = Boolean(startDate && endDate && startDate <= endDate && new Date(endDate) < new Date())

  return <div className="section-stack">
    <div className="dashboard-heading"><div><span className="eyebrow">HISTORICAL EXPLORER</span><h1 className="page-title">Look back at the weather.</h1><p className="page-subtitle">Review recent daily conditions and export the available archive as CSV.</p></div><LocationSearch currentLocation={location} onSelect={setLocation} compact /></div>
    <section className="form-card history-controls">
      <label className="form-field"><span>Start date</span><input type="date" value={startDate} max={endDate} onChange={(event) => setStartDate(event.target.value)} /></label>
      <label className="form-field"><span>End date</span><input type="date" value={endDate} min={startDate} max={dateInputValue(shiftDate(new Date(), -1))} onChange={(event) => setEndDate(event.target.value)} /></label>
      <span className="field-note">Historical archive data may be incomplete or model-derived. Choose a past date range.</span>
    </section>
    {!validRange && <div className="toast-note"><Info size={16} />Choose a valid past date range to load archive data.</div>}
    {query.isLoading && <LoadingPanel label="Loading historical weather" />}
    {query.isError && <ErrorPanel message={query.error.message} onRetry={() => void query.refetch()} />}
    {query.data && <>
      <section className="panel chart-panel">
        <div className="panel-heading"><div><span className="eyebrow">{location?.name}</span><h2>Daily temperature and precipitation</h2></div><button type="button" className="button button-quiet" onClick={() => downloadCsv(`skypulse-${location?.name.toLowerCase().replaceAll(/[^a-z0-9]+/g, '-')}-${startDate}-${endDate}.csv`, ['Date', 'High', 'Low', 'Precipitation', 'Max wind', 'Weather code'], query.data.map((day) => [day.date, day.max, day.min, day.precipitation, day.windSpeedMax, day.weatherCode]))}><Download size={15} />Export CSV</button></div>
        <div className="chart-wrap history-chart"><ResponsiveContainer width="100%" height="100%"><AreaChart data={query.data} margin={{ top: 10, right: 8, left: -16, bottom: 0 }}><defs><linearGradient id="historicalTemp" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#54b7ff" stopOpacity={0.26} /><stop offset="100%" stopColor="#54b7ff" stopOpacity={0.01} /></linearGradient></defs><CartesianGrid stroke="var(--chart-grid)" strokeDasharray="4 6" vertical={false} /><XAxis dataKey="date" tickFormatter={(value) => formatDate(String(value), 'UTC', { month: 'short', day: 'numeric' })} tick={{ fill: 'var(--muted)', fontSize: 10 }} tickLine={false} axisLine={false} minTickGap={20} /><YAxis yAxisId="temp" tick={{ fill: 'var(--muted)', fontSize: 10 }} tickLine={false} axisLine={false} unit="°" width={42} /><YAxis yAxisId="rain" orientation="right" tick={{ fill: 'var(--muted)', fontSize: 10 }} tickLine={false} axisLine={false} width={40} /><Tooltip contentStyle={{ background: 'var(--panel)', border: '1px solid var(--border)', borderRadius: 12, color: 'var(--text)' }} /><Legend /><Area yAxisId="temp" type="monotone" dataKey="max" name="High" stroke="#54b7ff" fill="url(#historicalTemp)" /><Line yAxisId="temp" type="monotone" dataKey="min" name="Low" stroke="#b49cff" strokeWidth={2} /><Line yAxisId="rain" type="monotone" dataKey="precipitation" name={`Precipitation (${units.precipitation})`} stroke="#52d2df" strokeWidth={2} /></AreaChart></ResponsiveContainer></div>
      </section>
      <section className="panel"><div className="panel-heading"><div><span className="eyebrow">DAILY RECORDS</span><h2>{query.data.length} days · {formatDate(startDate, 'UTC')} – {formatDate(endDate, 'UTC')}</h2></div></div><div className="history-list">{query.data.map((day) => <article className="history-row" key={day.date}><strong>{formatDate(day.date, 'UTC', { weekday: 'short', month: 'short', day: 'numeric' })}</strong><span>{formatTemperature(day.min, units.temperature)} / {formatTemperature(day.max, units.temperature)}</span><span>{formatNumber(day.precipitation, 1)} {units.precipitation}</span><span>Wind {formatNumber(day.windSpeedMax, 1)} {units.wind}</span></article>)}</div></section>
      <p className="source-note">Source: Open-Meteo Historical Weather API. Historical reanalysis is a modelled record, not a station observation.</p>
    </>}
  </div>
}
