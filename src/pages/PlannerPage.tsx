import { useMemo, useState } from 'react'
import { useShallow } from 'zustand/react/shallow'
import { CalendarCheck2, Info } from 'lucide-react'
import LocationSearch from '../components/weather/LocationSearch'
import { ErrorPanel, LoadingPanel } from '../components/ui/StatePanel'
import { useAirQuality, useWeather } from '../hooks/useWeather'
import { useLocationStore } from '../stores/locationStore'
import { useSettingsStore } from '../stores/settingsStore'
import { ACTIVITY_OPTIONS, rankActivityWindows } from '../utils/activity'
import { formatDate, formatLocalTime, formatNumber } from '../utils/format'

export default function PlannerPage() {
  const location = useLocationStore((state) => state.selectedLocation)
  const setLocation = useLocationStore((state) => state.setSelectedLocation)
  const [activityId, setActivityId] = useState(ACTIVITY_OPTIONS[0].id)
  const units = useSettingsStore(useShallow((state) => ({ temperature: state.temperatureUnit, wind: state.windSpeedUnit, precipitation: state.precipitationUnit })))
  const timeFormat = useSettingsStore((state) => state.timeFormat)
  const weather = useWeather(location, units)
  const air = useAirQuality(location)
  const activity = ACTIVITY_OPTIONS.find((option) => option.id === activityId) || ACTIVITY_OPTIONS[0]
  const activityInUnits = useMemo(() => ({
    ...activity,
    minTemperature: units.temperature === 'fahrenheit' ? activity.minTemperature * 9 / 5 + 32 : activity.minTemperature,
    maxTemperature: units.temperature === 'fahrenheit' ? activity.maxTemperature * 9 / 5 + 32 : activity.maxTemperature,
    maxWind: units.wind === 'mph' ? activity.maxWind * 0.621371 : units.wind === 'ms' ? activity.maxWind / 3.6 : activity.maxWind,
  }), [activity, units.temperature, units.wind])
  const windows = useMemo(() => weather.data ? rankActivityWindows(weather.data.hourly, activityInUnits, air.data) : [], [weather.data, activityInUnits, air.data])

  if (!location) return <LoadingPanel label="Preparing your planner" />
  return <div className="section-stack">
    <div className="dashboard-heading"><div><span className="eyebrow">ACTIVITY PLANNER</span><h1 className="page-title">Find a better time to head out.</h1><p className="page-subtitle">A simple, adjustable guide using the forecast and available air-quality estimates.</p></div><LocationSearch currentLocation={location} onSelect={setLocation} compact /></div>
    <section className="form-card"><label className="form-field"><span>What are you planning?</span><select value={activityId} onChange={(event) => setActivityId(event.target.value as typeof activityId)}>{ACTIVITY_OPTIONS.map((option) => <option key={option.id} value={option.id}>{option.label}</option>)}</select><small className="field-note">{activity.description}. Preferences are broad planning ranges, not safety limits.</small></label></section>
    {weather.isLoading && !weather.data && <LoadingPanel label="Checking upcoming forecast hours" />}
    {weather.isError && !weather.data && <ErrorPanel message={weather.error.message} onRetry={() => void weather.refetch()} />}
    {weather.data && <>
      {windows.length > 0 ? <section className="panel"><div className="panel-heading"><div><span className="eyebrow">UPCOMING DAYLIGHT HOURS</span><h2>Times that may fit your plan</h2></div><span className="panel-meta">{formatDate(weather.data.current.time, weather.data.timezone)}</span></div>
        {windows.slice(0, 8).map((window) => <article className="activity-window" key={window.hour.time}>
          <strong>{formatLocalTime(window.hour.time, weather.data.timezone, timeFormat)}</strong>
          <span className={`activity-score ${window.score < 45 ? 'low' : window.score < 75 ? 'mid' : ''}`}>{window.score}/100</span>
          <div><strong>{window.rating}</strong><small>{formatNumber(window.hour.temperature)}° · {formatNumber(window.hour.precipitationProbability)}% rain · {formatNumber(window.hour.windSpeed)} {units.wind}</small><small>{window.reasons.join(' · ')}</small></div>
        </article>)}
      </section> : <div className="toast-note"><CalendarCheck2 size={17} /><span>No daylight forecast hours are currently available for this activity and location.</span></div>}
      <div className="toast-note"><Info size={16} /><span>Suggestions use configurable weather ranges and model forecasts. Weather can change; this is not a safety guarantee or official warning. AQI guidance is general and not medical advice.</span></div>
      <p className="source-note">Weather from Open-Meteo · Air-quality model: {air.data ? air.data.source : 'not available for this location'}.</p>
    </>}
  </div>
}
