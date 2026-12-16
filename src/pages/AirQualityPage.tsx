import { Info } from 'lucide-react'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import LocationSearch from '../components/weather/LocationSearch'
import { ErrorPanel, LoadingPanel } from '../components/ui/StatePanel'
import { useAirQuality } from '../hooks/useWeather'
import { useLocationStore } from '../stores/locationStore'
import { describeUsAqi } from '../utils/airQuality'
import { formatLocalTime, formatNumber } from '../utils/format'

export default function AirQualityPage() {
  const location = useLocationStore((state) => state.selectedLocation)
  const setLocation = useLocationStore((state) => state.setSelectedLocation)
  const query = useAirQuality(location)

  if (!location) return <LoadingPanel label="Preparing air quality location" />
  const aqi = describeUsAqi(query.data?.current.usAqi)

  return <div className="section-stack">
    <div className="dashboard-heading"><div><span className="eyebrow">AIR QUALITY</span><h1 className="page-title">Breathe with better context.</h1><p className="page-subtitle">Explore modelled air-quality estimates alongside pollutant trends for your selected city.</p></div><LocationSearch currentLocation={location} onSelect={setLocation} compact /></div>
    {query.isLoading && <LoadingPanel label="Loading air quality estimates" />}
    {query.isError && !query.data && <ErrorPanel message={query.error.message} onRetry={() => void query.refetch()} />}
    {query.data && <>
      <section className="aqi-large">
        <div className="aqi-large-number" style={{ background: aqi?.background, color: aqi?.color }}><strong>{query.data.current.usAqi ?? '—'}</strong><span>US AQI</span></div>
        <div className="aqi-large-copy"><span className="eyebrow">{location.name}{location.country ? ` · ${location.country}` : ''}</span><h2 style={{ color: aqi?.color }}>{aqi?.level || 'Current AQI unavailable'}</h2><p>{aqi?.guidance || 'No current estimate is available for this location. Try again later.'} This is general information, not medical advice.</p></div>
      </section>
      <div className="page-grid-three">
        {[
          ['PM2.5', query.data.current.pm25, 'Fine particulate matter'],
          ['PM10', query.data.current.pm10, 'Coarse particulate matter'],
          ['Ozone', query.data.current.ozone, 'O₃ estimate'],
          ['Nitrogen dioxide', query.data.current.nitrogenDioxide, 'NO₂ estimate'],
          ['Sulfur dioxide', query.data.current.sulfurDioxide, 'SO₂ estimate'],
          ['Carbon monoxide', query.data.current.carbonMonoxide, 'CO estimate'],
        ].map(([label, value, note]) => <article key={String(label)} className="pollutant-card"><span>{label}</span><strong>{value === null ? '—' : `${formatNumber(value as number, 1)} μg/m³`}</strong><small>{note}</small></article>)}
      </div>
      <section className="panel chart-panel">
        <div className="panel-heading"><div><span className="eyebrow">NEXT HOURS</span><h2>Estimated AQI trend</h2></div><span className="panel-meta">US AQI scale</span></div>
        {query.data.hourly.some((point) => point.usAqi !== null) ? <div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><AreaChart data={query.data.hourly.filter((point) => point.usAqi !== null).slice(0, 36).map((point) => ({ time: formatLocalTime(point.time, query.data.timezone), aqi: point.usAqi }))} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
          <defs><linearGradient id="aqiFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#53d4ab" stopOpacity={0.28} /><stop offset="95%" stopColor="#53d4ab" stopOpacity={0.01} /></linearGradient></defs>
          <CartesianGrid stroke="var(--chart-grid)" strokeDasharray="4 6" vertical={false} />
          <XAxis dataKey="time" tick={{ fill: 'var(--muted)', fontSize: 10 }} tickLine={false} axisLine={false} minTickGap={25} />
          <YAxis tick={{ fill: 'var(--muted)', fontSize: 10 }} tickLine={false} axisLine={false} width={42} />
          <Tooltip contentStyle={{ background: 'var(--panel)', border: '1px solid var(--border)', borderRadius: 12, color: 'var(--text)' }} formatter={(value) => [value, 'US AQI']} />
          <Area type="monotone" dataKey="aqi" stroke="#53d4ab" strokeWidth={2.5} fill="url(#aqiFill)" />
        </AreaChart></ResponsiveContainer></div> : <p className="muted">Hourly AQI estimates are not available right now.</p>}
        <p className="chart-footnote">Modelled estimates from Open-Meteo Air Quality; not readings from a local monitoring station.</p>
      </section>
      <div className="toast-note"><Info size={16} /><span>AQI categories use the U.S. EPA scale. Follow local public-health guidance, especially if you have a respiratory or heart condition.</span></div>
      <p className="source-note">Data source: Open-Meteo Air Quality API · Requested at {formatLocalTime(query.data.current.time, query.data.timezone)} · <a href="https://open-meteo.com/en/docs/air-quality-api" target="_blank" rel="noreferrer">Provider documentation</a></p>
    </>}
  </div>
}
