import { useQuery } from '@tanstack/react-query'
import { ArrowRight, CalendarDays, Info, Plane } from 'lucide-react'
import { useState } from 'react'
import { useShallow } from 'zustand/react/shallow'
import LocationSearch from '../components/weather/LocationSearch'
import WeatherIcon from '../components/weather/WeatherIcon'
import { ErrorPanel, LoadingPanel } from '../components/ui/StatePanel'
import { fetchWeatherForDate } from '../services/api/openMeteo'
import { useLocationStore } from '../stores/locationStore'
import { useSettingsStore } from '../stores/settingsStore'
import { dateInputValue, formatDate, formatNumber, formatTemperature } from '../utils/format'
import { describeWeather } from '../utils/weatherCodes'
import type { Location } from '../types/weather'

function useTripForecast(location: Location | null, date: string, units: { temperature: 'celsius' | 'fahrenheit'; wind: 'kmh' | 'mph' | 'ms'; precipitation: 'mm' | 'inch' }) {
  return useQuery({
    queryKey: ['trip-weather', location?.id, date, units],
    queryFn: ({ signal }) => {
      if (!location) throw new Error('Choose a location.')
      return fetchWeatherForDate(location, date, units, signal)
    },
    enabled: Boolean(location && date),
    staleTime: 15 * 60 * 1000,
    gcTime: 24 * 60 * 60 * 1000,
    retry: 1,
    meta: { persist: location ? !location.isCurrent : false },
  })
}

function TripWeatherCard({ location, date, units }: { location: Location; date: string; units: { temperature: 'celsius' | 'fahrenheit'; wind: 'kmh' | 'mph' | 'ms'; precipitation: 'mm' | 'inch' } }) {
  const query = useTripForecast(location, date, units)
  if (query.isLoading && !query.data) return <div className="panel"><LoadingPanel label={`Checking ${location.name}`} /></div>
  if (query.isError && !query.data) return <div className="panel"><ErrorPanel message={`${location.name}: ${query.error.message}`} onRetry={() => void query.refetch()} /></div>
  if (!query.data) return null
  const day = query.data
  const weather = describeWeather(day.weatherCode)
  const weatherRisk = (day.precipitationProbabilityMax ?? 0) >= 60 || weather.kind === 'storm' || weather.kind === 'snow'

  return <article className="travel-weather-card">
    <div className="travel-card-top"><div><span className="eyebrow">{day.source === 'forecast' ? 'FORECAST' : 'HISTORICAL'}</span><h2>{location.name}</h2><p>{[location.admin1, location.country].filter(Boolean).join(', ')}</p></div><WeatherIcon code={day.weatherCode} size={35} /></div>
    <div className="travel-range"><strong>{formatTemperature(day.max, units.temperature)}</strong><span>{weather.label}</span><small>High</small><strong>{formatTemperature(day.min, units.temperature)}</strong><small>Low</small></div>
    <div className="comparison-metrics"><span>Precipitation{day.precipitationProbabilityMax !== null && <strong>{formatNumber(day.precipitationProbabilityMax)}% chance</strong>}<strong>{formatNumber(day.precipitation, 1)} {units.precipitation}</strong></span><span>Max wind<strong>{formatNumber(day.windSpeedMax, 1)} {units.wind}</strong></span></div>
    {weatherRisk && <div className="travel-warning"><Info size={15} />Weather to plan around: forecast precipitation or conditions may affect outdoor plans. This is not a road report or official travel warning.</div>}
  </article>
}

export default function TravelPage() {
  const defaultLocation = useLocationStore((state) => state.selectedLocation)
  const [origin, setOrigin] = useState<Location | null>(defaultLocation)
  const [destination, setDestination] = useState<Location | null>(null)
  const [date, setDate] = useState(dateInputValue(new Date()))
  const units = useSettingsStore(useShallow((state) => ({ temperature: state.temperatureUnit, wind: state.windSpeedUnit, precipitation: state.precipitationUnit })))

  return <div className="section-stack">
    <div className="dashboard-heading"><div><span className="eyebrow">TRAVEL WEATHER PLANNER</span><h1 className="page-title">Check the weather at your stops.</h1><p className="page-subtitle">Compare date-specific forecasts for your origin and destination. This tool does not provide routes, road conditions or travel times.</p></div></div>
    <section className="form-card travel-controls">
      <div className="travel-location-field"><label className="form-field"><span>Origin</span><LocationSearch currentLocation={origin} compact label="Search origin city" onSelect={setOrigin} /></label><ArrowRight className="travel-control-arrow" /></div>
      <div className="travel-location-field"><label className="form-field"><span>Destination</span><LocationSearch currentLocation={destination} compact label="Search destination city" onSelect={setDestination} /></label></div>
      <label className="form-field travel-date"><span>Travel date</span><span className="date-control"><CalendarDays size={16} /><input type="date" value={date} onChange={(event) => setDate(event.target.value)} /></span></label>
    </section>
    {date && <p className="field-note">Date selected: {formatDate(date, origin?.timezone || 'UTC', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}. Past dates use the historical archive; future dates use the available forecast window.</p>}
    <div className="page-grid-two">
      {origin && <TripWeatherCard location={origin} date={date} units={units} />}
      {destination ? <TripWeatherCard location={destination} date={date} units={units} /> : <div className="empty-panel"><Plane size={26} color="var(--blue)" /><h3>Choose a destination</h3><p>Select another city to compare weather for your travel date.</p></div>}
    </div>
    <div className="toast-note"><Info size={16} /><span>Travel forecasts describe weather at selected locations only. They do not indicate verified road conditions, closures, travel safety or journey duration.</span></div>
  </div>
}
