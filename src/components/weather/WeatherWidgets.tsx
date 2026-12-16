import {
  Activity,
  ArrowDown,
  ArrowUp,
  CloudRain,
  Droplets,
  Eye,
  Gauge,
  SunMedium,
  Wind,
  Sunrise,
  Sunset,
  type LucideIcon,
} from 'lucide-react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { AirQualitySnapshot, DailyForecast, HourlyForecast, WeatherSnapshot } from '../../types/weather'
import type { TemperatureUnit, TimeFormat, WindSpeedUnit } from '../../types/weather'
import { describeUsAqi } from '../../utils/airQuality'
import { formatDate, formatLocalTime, formatNumber, formatTemperature } from '../../utils/format'
import { describeWeather } from '../../utils/weatherCodes'
import WeatherIcon from './WeatherIcon'

export function CurrentWeatherCard({ snapshot, unit }: { snapshot: WeatherSnapshot; unit: TemperatureUnit }) {
  const condition = describeWeather(snapshot.current.weatherCode)
  return <section className={`current-card condition-${condition.kind} ${!snapshot.current.isDay ? 'condition-night' : ''}`} aria-label="Current weather">
    <div className="current-card-glow" />
    <div className="current-topline"><span className="eyebrow">CURRENT CONDITIONS</span><span className="live-dot"><i /> Live model</span></div>
    <div className="current-content">
      <div className="current-reading">
        <div className="current-location">{snapshot.location.name}<span>{[snapshot.location.admin1, snapshot.location.country].filter(Boolean).join(', ')}</span></div>
        <div className="current-temperature">{formatTemperature(snapshot.current.temperature, unit)}</div>
        <p className="current-condition">{condition.label}<span>Feels like {formatTemperature(snapshot.current.apparentTemperature, unit)}</span></p>
      </div>
      <div className="current-art"><WeatherIcon code={snapshot.current.weatherCode} isDay={snapshot.current.isDay} size={88} /><div className="current-range"><span><ArrowDown size={14} /> {formatTemperature(snapshot.daily[0]?.min ?? snapshot.current.temperature, unit)}</span><span><ArrowUp size={14} /> {formatTemperature(snapshot.daily[0]?.max ?? snapshot.current.temperature, unit)}</span></div></div>
    </div>
    <div className="current-footer"><span>{formatDate(snapshot.current.time.slice(0, 10), snapshot.timezone, { weekday: 'long', month: 'long', day: 'numeric' })}</span><span>Updated {formatLocalTime(snapshot.fetchedAt, snapshot.timezone, '12h')}</span></div>
  </section>
}

interface Metric {
  label: string
  value: string
  note: string
  icon: LucideIcon
  tint: string
}

function MetricCard({ metric }: { metric: Metric }) {
  const Icon = metric.icon
  return <article className="metric-card">
    <div className={`metric-icon ${metric.tint}`}><Icon size={18} strokeWidth={1.8} /></div>
    <div className="metric-copy"><span>{metric.label}</span><strong>{metric.value}</strong><small>{metric.note}</small></div>
  </article>
}

export function WeatherMetrics({ snapshot, unit, windUnit }: { snapshot: WeatherSnapshot; unit: TemperatureUnit; windUnit: WindSpeedUnit }) {
  const current = snapshot.current
  const windLabel = windUnit === 'ms' ? 'm/s' : windUnit === 'mph' ? 'mph' : 'km/h'
  const visibility = current.visibility === null ? '—' : `${formatNumber(current.visibility / 1000, 1)} km`
  const metrics: Metric[] = [
    { label: 'Humidity', value: `${formatNumber(current.humidity)}%`, note: 'Relative humidity', icon: Droplets, tint: 'blue' },
    { label: 'Wind', value: `${formatNumber(current.windSpeed)} ${windLabel}`, note: `Gusts ${formatNumber(current.windGusts)} ${windLabel}`, icon: Wind, tint: 'violet' },
    { label: 'Precipitation', value: `${formatNumber(current.precipitation, 1)} ${unit === 'fahrenheit' ? 'in' : 'mm'}`, note: 'At this hour', icon: CloudRain, tint: 'cyan' },
    { label: 'Pressure', value: `${formatNumber(current.pressure)} hPa`, note: 'Mean sea-level', icon: Gauge, tint: 'amber' },
    { label: 'UV index', value: formatNumber(snapshot.daily[0]?.uvIndexMax, 1), note: 'Today’s peak', icon: SunMedium, tint: 'orange' },
    { label: 'Visibility', value: visibility, note: 'Modelled estimate', icon: Eye, tint: 'green' },
  ]
  return <div className="metric-grid">{metrics.map((metric) => <MetricCard key={metric.label} metric={metric} />)}</div>
}

export function SunriseSunset({ day, timezone, timeFormat }: { day: DailyForecast; timezone: string; timeFormat: TimeFormat }) {
  return <article className="sun-card">
    <div className="sun-item"><span className="sun-symbol sunrise"><Sunrise size={19} /></span><div><small>Sunrise</small><strong>{formatLocalTime(day.sunrise, timezone, timeFormat)}</strong></div></div>
    <div className="sun-track"><span /></div>
    <div className="sun-item"><span className="sun-symbol sunset"><Sunset size={19} /></span><div><small>Sunset</small><strong>{formatLocalTime(day.sunset, timezone, timeFormat)}</strong></div></div>
  </article>
}

export function HourlyForecast({ hours, currentTime, timezone, unit, timeFormat }: { hours: HourlyForecast[]; currentTime: string; timezone: string; unit: TemperatureUnit; timeFormat: TimeFormat }) {
  const nextHours = hours.filter((hour) => hour.time >= currentTime).slice(0, 24)
  return <section className="panel hourly-panel">
    <div className="panel-heading"><div><span className="eyebrow">PLAN AHEAD</span><h2>Next hours</h2></div><span className="panel-meta">24-hour outlook</span></div>
    <div className="hourly-scroll" aria-label="Hourly forecast for the next 24 hours">
      {nextHours.map((hour, index) => <article className={`hour-item ${index === 0 ? 'hour-now' : ''}`} key={hour.time}>
        <span className="hour-label">{index === 0 ? 'Now' : formatLocalTime(hour.time, timezone, timeFormat)}</span>
        <WeatherIcon code={hour.weatherCode} isDay={hour.isDay} size={25} className="hour-icon" />
        <strong>{formatTemperature(hour.temperature, unit)}</strong>
        <span className="hour-rain"><CloudRain size={12} /> {formatNumber(hour.precipitationProbability)}%</span>
      </article>)}
    </div>
  </section>
}

export function TemperatureChart({ hours, currentTime, timezone, timeFormat, unit }: { hours: HourlyForecast[]; currentTime: string; timezone: string; timeFormat: TimeFormat; unit: TemperatureUnit }) {
  const chartData = hours.filter((hour) => hour.time >= currentTime).slice(0, 24).filter((_, index) => index % 2 === 0).map((hour) => ({
    time: formatLocalTime(hour.time, timezone, timeFormat),
    temperature: Math.round(hour.temperature),
    feels: Math.round(hour.apparentTemperature),
    rain: Math.round(hour.precipitationProbability),
  }))

  return <section className="panel chart-panel">
    <div className="panel-heading"><div><span className="eyebrow">THE DAY AHEAD</span><h2>Temperature trend</h2></div><span className="chart-legend"><i /> Temperature <i className="legend-soft" /> Feels like</span></div>
    <div className="chart-wrap" role="img" aria-label={`Hourly temperature chart in degrees ${unit === 'celsius' ? 'Celsius' : 'Fahrenheit'}`}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData} margin={{ top: 10, right: 8, left: -16, bottom: 0 }}>
          <defs><linearGradient id="temperatureFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#56b4ff" stopOpacity={0.28} /><stop offset="95%" stopColor="#56b4ff" stopOpacity={0.01} /></linearGradient></defs>
          <CartesianGrid stroke="var(--chart-grid)" strokeDasharray="4 6" vertical={false} />
          <XAxis dataKey="time" tick={{ fill: 'var(--muted)', fontSize: 11 }} tickLine={false} axisLine={false} minTickGap={22} />
          <YAxis tick={{ fill: 'var(--muted)', fontSize: 11 }} tickLine={false} axisLine={false} unit="°" width={42} />
          <Tooltip contentStyle={{ background: 'var(--panel)', border: '1px solid var(--border)', borderRadius: 12, color: 'var(--text)' }} formatter={(value, name) => [`${value}°`, name === 'temperature' ? 'Temperature' : 'Feels like']} />
          <Area type="monotone" dataKey="feels" stroke="#92a5bf" strokeWidth={2} strokeDasharray="5 5" fill="transparent" activeDot={false} />
          <Area type="monotone" dataKey="temperature" stroke="#56b4ff" strokeWidth={3} fill="url(#temperatureFill)" activeDot={{ r: 5, fill: '#56b4ff', stroke: 'var(--panel)', strokeWidth: 3 }} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
    <p className="chart-footnote">Forecast model · Local time at {timezone}</p>
  </section>
}

export function DailyForecast({ days, timezone, unit, timeFormat }: { days: DailyForecast[]; timezone: string; unit: TemperatureUnit; timeFormat: TimeFormat }) {
  return <section className="panel daily-panel">
    <div className="panel-heading"><div><span className="eyebrow">LONGER RANGE</span><h2>10-day outlook</h2></div><span className="panel-meta">Model forecast</span></div>
    <div className="daily-list">
      {days.slice(0, 10).map((day, index) => <article className="daily-row" key={day.date}>
        <span className="daily-day">{index === 0 ? 'Today' : formatDate(day.date, timezone, { weekday: 'short' })}<small>{formatDate(day.date, timezone, { month: 'short', day: 'numeric' })}</small></span>
        <WeatherIcon code={day.weatherCode} size={22} className="daily-icon" />
        <span className="daily-condition">{describeWeather(day.weatherCode).label}</span>
        <span className="daily-rain"><CloudRain size={13} /> {formatNumber(day.precipitationProbabilityMax)}%</span>
        <span className="daily-min">{formatTemperature(day.min, unit)}</span>
        <div className="temperature-range" aria-label={`Low ${Math.round(day.min)} degrees, high ${Math.round(day.max)} degrees`}>
          <span style={{ left: `${Math.max(0, Math.min(90, 10 + (day.min + 10) * 1.3))}%`, width: `${Math.max(10, Math.min(90, 18 + (day.max - day.min) * 2.2))}%` }} />
        </div>
        <span className="daily-max">{formatTemperature(day.max, unit)}</span>
        <span className="daily-sunrise"><Sunrise size={13} /> {formatLocalTime(day.sunrise, timezone, timeFormat)}</span>
      </article>)}
    </div>
  </section>
}

export function AirQualityCard({ snapshot }: { snapshot: AirQualitySnapshot | undefined }) {
  if (!snapshot) return <section className="panel air-card air-card-empty"><div className="panel-heading"><div><span className="eyebrow">BREATHE A LITTLE EASIER</span><h2>Air quality</h2></div><Activity size={19} /></div><p className="muted">Air quality data is not available for this location right now.</p></section>
  const aqi = describeUsAqi(snapshot.current.usAqi)
  return <section className="panel air-card">
    <div className="panel-heading"><div><span className="eyebrow">BREATHE A LITTLE EASIER</span><h2>Air quality</h2></div><Activity size={19} /></div>
    <div className="aqi-content">
      <div className="aqi-number" style={{ background: aqi?.background, color: aqi?.color }}><strong>{snapshot.current.usAqi ?? '—'}</strong><span>US AQI</span></div>
      <div><strong className="aqi-level" style={{ color: aqi?.color }}>{aqi?.level || 'Unavailable'}</strong><p>{aqi?.guidance || 'No current estimate available.'}</p></div>
    </div>
    <div className="pollutant-row"><span>PM2.5 <strong>{snapshot.current.pm25 === null ? '—' : `${formatNumber(snapshot.current.pm25, 1)} μg/m³`}</strong></span><span>PM10 <strong>{snapshot.current.pm10 === null ? '—' : `${formatNumber(snapshot.current.pm10, 1)} μg/m³`}</strong></span></div>
    <p className="chart-footnote">Modelled estimate · Open-Meteo Air Quality</p>
  </section>
}

export function FreshnessBadge({ updatedAt, stale }: { updatedAt: number; stale: boolean }) {
  return <span className={`freshness-badge ${stale ? 'is-stale' : ''}`}><i />{stale ? 'Showing saved weather' : `Updated ${formatLocalTime(new Date(updatedAt).toISOString())}`}</span>
}

export function StatPill({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: string }) {
  return <span className="stat-pill"><Icon size={14} /><small>{label}</small><strong>{value}</strong></span>
}
