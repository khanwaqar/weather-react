import { useEffect, useMemo, useState } from 'react'
import { useShallow } from 'zustand/react/shallow'
import { Bookmark, CloudSun, Map, RefreshCw, Sparkles, TriangleAlert } from 'lucide-react'
import { Link } from 'react-router-dom'
import { AirQualityCard, CurrentWeatherCard, DailyForecast, FreshnessBadge, HourlyForecast, SunriseSunset, TemperatureChart, WeatherMetrics } from '../components/weather/WeatherWidgets'
import LocationSearch from '../components/weather/LocationSearch'
import { ErrorPanel, LoadingPanel } from '../components/ui/StatePanel'
import { useAirQuality, useWeather } from '../hooks/useWeather'
import { useLocationStore } from '../stores/locationStore'
import { useSettingsStore } from '../stores/settingsStore'
import { formatDate } from '../utils/format'
import { evaluateWeatherAlerts } from '../utils/alerts'

export default function DashboardPage() {
  const location = useLocationStore((state) => state.selectedLocation)
  const setLocation = useLocationStore((state) => state.setSelectedLocation)
  const favorites = useLocationStore((state) => state.favorites)
  const toggleFavorite = useLocationStore((state) => state.toggleFavorite)
  const units = useSettingsStore(useShallow((state) => ({ temperature: state.temperatureUnit, wind: state.windSpeedUnit, precipitation: state.precipitationUnit })))
  const windUnit = useSettingsStore((state) => state.windSpeedUnit)
  const timeFormat = useSettingsStore((state) => state.timeFormat)
  const alertPreferences = useSettingsStore((state) => state.alerts)
  const weather = useWeather(location, units)
  const airQuality = useAirQuality(location)
  const [isOnline, setIsOnline] = useState(navigator.onLine)
  const isFavorite = Boolean(location && favorites.some((favorite) => favorite.id === location.id))
  const alerts = useMemo(() => weather.data ? evaluateWeatherAlerts(weather.data, airQuality.data, alertPreferences) : [], [weather.data, airQuality.data, alertPreferences])

  useEffect(() => {
    const onOnline = () => setIsOnline(true)
    const onOffline = () => setIsOnline(false)
    window.addEventListener('online', onOnline)
    window.addEventListener('offline', onOffline)
    return () => {
      window.removeEventListener('online', onOnline)
      window.removeEventListener('offline', onOffline)
    }
  }, [])

  useEffect(() => {
    if (!alertPreferences.browserNotifications || !('Notification' in window) || Notification.permission !== 'granted' || !location) return
    const today = new Date().toISOString().slice(0, 10)
    for (const alert of alerts) {
      const key = `skypulse-alert-${location.id}-${today}-${alert.key}`
      if (sessionStorage.getItem(key)) continue
      new Notification(`SkyPulse · ${alert.title}`, { body: alert.detail, tag: key })
      sessionStorage.setItem(key, 'shown')
    }
  }, [alertPreferences.browserNotifications, alerts, location])

  if (!location) return <LoadingPanel label="Preparing your local forecast" />

  return <div className="section-stack dashboard-page">
    <div className="dashboard-heading">
      <div><span className="eyebrow">YOUR WEATHER DESK</span><h1 className="page-title">Good day, plan with confidence.</h1><p className="page-subtitle">A clear view of what’s happening now and what’s ahead.</p></div>
      <div className="dashboard-actions">
        <LocationSearch currentLocation={location} onSelect={setLocation} />
        <button type="button" className={`icon-button ${isFavorite ? 'favorite-active' : ''}`} onClick={() => toggleFavorite(location)} aria-pressed={isFavorite} aria-label={isFavorite ? 'Remove location from saved places' : 'Save location'} title={isFavorite ? 'Remove saved location' : 'Save location'}><Bookmark size={17} fill={isFavorite ? 'currentColor' : 'none'} /></button>
        <button type="button" className="icon-button" onClick={() => { void weather.refetch(); void airQuality.refetch() }} aria-label="Refresh weather data" title="Refresh weather"><RefreshCw size={16} /></button>
      </div>
    </div>

    {favorites.length > 0 && <div className="favorite-strip" aria-label="Saved locations">
      <span className="micro-label">SAVED</span>
      {favorites.map((favorite) => <button type="button" key={favorite.id} onClick={() => setLocation(favorite)} className={favorite.id === location.id ? 'selected' : ''}><Bookmark size={12} fill="currentColor" />{favorite.name}</button>)}
    </div>}

    {!isOnline && <div className="dashboard-banner"><TriangleAlert size={16} />You’re offline. Weather shown below may be saved data from an earlier visit.</div>}
    {weather.isError && !weather.data && <ErrorPanel message={weather.error.message} onRetry={() => void weather.refetch()} />}
    {weather.isLoading && !weather.data && <LoadingPanel />}

    {weather.data && <>
      {weather.isError && <div className="dashboard-banner"><TriangleAlert size={16} />Couldn’t refresh this forecast. Showing the last available weather data.</div>}
      {alerts.length > 0 && <section className="weather-watch-list" aria-label="Weather watch updates">{alerts.map((alert) => <div className="dashboard-banner" key={alert.key}><TriangleAlert size={16} /><span><strong>{alert.title}:</strong> {alert.detail}</span></div>)}</section>}
      <div className="dashboard-grid">
        <div className="dashboard-main">
          <CurrentWeatherCard snapshot={weather.data} unit={units.temperature} />
          <div className="panel-heading dashboard-update"><span className="muted">{formatDate(weather.data.current.time.slice(0, 10), weather.data.timezone, { weekday: 'long', month: 'long', day: 'numeric' })} · {location.name}</span><FreshnessBadge updatedAt={weather.dataUpdatedAt} stale={weather.isStale || !isOnline} /></div>
          <WeatherMetrics snapshot={weather.data} unit={units.temperature} windUnit={windUnit} />
          <TemperatureChart hours={weather.data.hourly} currentTime={weather.data.current.time} timezone={weather.data.timezone} timeFormat={timeFormat} unit={units.temperature} />
        </div>
        <aside className="dashboard-side" aria-label="Additional forecast information">
          <AirQualityCard snapshot={airQuality.data} />
          {weather.data.daily[0] && <SunriseSunset day={weather.data.daily[0]} timezone={weather.data.timezone} timeFormat={timeFormat} />}
          <div className="panel weather-tools-card">
            <div className="panel-heading"><div><span className="eyebrow">MAKE A PLAN</span><h2>Weather tools</h2></div><Sparkles size={18} color="var(--gold)" /></div>
            <Link to="/planner" className="tool-link"><span>Check an outdoor activity</span><span>→</span></Link>
            <Link to="/compare" className="tool-link"><span>Compare a few cities</span><span>→</span></Link>
            <Link to="/map" className="tool-link"><span>Open weather map</span><Map size={15} /></Link>
          </div>
        </aside>
      </div>
      <HourlyForecast hours={weather.data.hourly} currentTime={weather.data.current.time} timezone={weather.data.timezone} unit={units.temperature} timeFormat={timeFormat} />
      <DailyForecast days={weather.data.daily} timezone={weather.data.timezone} unit={units.temperature} timeFormat={timeFormat} />
      <p className="source-note">Weather forecasts are modelled estimates from Open-Meteo and are not official warnings. Air quality values are modelled estimates, not local monitoring-station observations.</p>
    </>}
    <div className="dashboard-default-note"><CloudSun size={14} /> New to SkyPulse? We’ll start with Islamabad unless you’ve saved another city.</div>
  </div>
}
