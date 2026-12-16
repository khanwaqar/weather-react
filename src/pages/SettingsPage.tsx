import { Bell, Check, RotateCcw } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useLocationStore } from '../stores/locationStore'
import { useSettingsStore } from '../stores/settingsStore'
import type { AlertPreferences } from '../types/weather'

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>
}

function OptionalNumberSetting({ label, value, onChange, help, max }: { label: string; value: number | null; onChange: (value: number | null) => void; help: string; max?: number }) {
  return <label className="setting-row"><span><strong>{label}</strong><small>{help}</small></span><input type="number" min="0" max={max || 1000} step="1" placeholder="Off" value={value ?? ''} onChange={(event) => onChange(event.target.value === '' ? null : Number(event.target.value))} /></label>
}

export default function SettingsPage() {
  const settings = useSettingsStore()
  const setTheme = useSettingsStore((state) => state.setTheme)
  const setTemperatureUnit = useSettingsStore((state) => state.setTemperatureUnit)
  const setWindSpeedUnit = useSettingsStore((state) => state.setWindSpeedUnit)
  const setPrecipitationUnit = useSettingsStore((state) => state.setPrecipitationUnit)
  const setTimeFormat = useSettingsStore((state) => state.setTimeFormat)
  const updateAlerts = useSettingsStore((state) => state.updateAlerts)
  const clearRecentLocations = useLocationStore((state) => state.clearRecentLocations)
  const location = useLocationStore((state) => state.selectedLocation)
  const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(null)
  const [installed, setInstalled] = useState(() => window.matchMedia('(display-mode: standalone)').matches || ('standalone' in navigator && Boolean((navigator as Navigator & { standalone?: boolean }).standalone)))

  useEffect(() => {
    const onInstall = (event: Event) => {
      event.preventDefault()
      setInstallPrompt(event as InstallPromptEvent)
    }
    window.addEventListener('beforeinstallprompt', onInstall)
    return () => window.removeEventListener('beforeinstallprompt', onInstall)
  }, [])

  async function enableNotifications() {
    if (!('Notification' in window)) return
    const permission = await Notification.requestPermission()
    updateAlerts({ browserNotifications: permission === 'granted' })
  }

  async function installApp() {
    if (!installPrompt) return
    await installPrompt.prompt()
    const choice = await installPrompt.userChoice
    setInstalled(choice.outcome === 'accepted')
    setInstallPrompt(null)
  }

  function updateAlert<K extends keyof AlertPreferences>(key: K, value: AlertPreferences[K]) {
    updateAlerts({ [key]: value })
  }

  return <div className="section-stack">
    <div className="dashboard-heading"><div><span className="eyebrow">PERSONALIZATION</span><h1 className="page-title">Make SkyPulse yours.</h1><p className="page-subtitle">Preferences are stored on this device. Precise current-location data is not saved to the location list.</p></div></div>
    <div className="settings-section">
      <section className="settings-group"><h3>Display</h3>
        <label className="setting-row"><span><strong>Theme</strong><small>Follow your device or choose a fixed theme.</small></span><select value={settings.theme} onChange={(event) => setTheme(event.target.value as typeof settings.theme)}><option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option></select></label>
        <label className="setting-row"><span><strong>Temperature</strong><small>Change units across dashboards and comparisons.</small></span><select value={settings.temperatureUnit} onChange={(event) => setTemperatureUnit(event.target.value as typeof settings.temperatureUnit)}><option value="celsius">Celsius (°C)</option><option value="fahrenheit">Fahrenheit (°F)</option></select></label>
        <label className="setting-row"><span><strong>Wind speed</strong><small>Used for forecasts and activity planning.</small></span><select value={settings.windSpeedUnit} onChange={(event) => setWindSpeedUnit(event.target.value as typeof settings.windSpeedUnit)}><option value="kmh">Kilometres per hour</option><option value="mph">Miles per hour</option><option value="ms">Metres per second</option></select></label>
        <label className="setting-row"><span><strong>Precipitation</strong><small>Choose how rainfall amounts are displayed.</small></span><select value={settings.precipitationUnit} onChange={(event) => setPrecipitationUnit(event.target.value as typeof settings.precipitationUnit)}><option value="mm">Millimetres</option><option value="inch">Inches</option></select></label>
        <label className="setting-row"><span><strong>Time</strong><small>Times follow each selected location’s timezone.</small></span><select value={settings.timeFormat} onChange={(event) => setTimeFormat(event.target.value as typeof settings.timeFormat)}><option value="12h">12-hour</option><option value="24h">24-hour</option></select></label>
      </section>
      <section className="settings-group"><h3>Weather watch</h3><p className="field-note">Optional, forecast-based checks run while SkyPulse is open. They are not official alerts.</p>
        <OptionalNumberSetting label="Rain probability" value={settings.alerts.rainProbability} max={100} onChange={(value) => updateAlert('rainProbability', value)} help="Notify when the next 6-hour forecast reaches this percent." />
        <OptionalNumberSetting label={`High temperature (${settings.temperatureUnit === 'celsius' ? '°C' : '°F'})`} value={settings.alerts.highTemperature} onChange={(value) => updateAlert('highTemperature', value)} help="Notify when today’s forecast high reaches this value." />
        <OptionalNumberSetting label={`Low temperature (${settings.temperatureUnit === 'celsius' ? '°C' : '°F'})`} value={settings.alerts.lowTemperature} onChange={(value) => updateAlert('lowTemperature', value)} help="Notify when today’s forecast low reaches this value." />
        <OptionalNumberSetting label={`Wind (${settings.windSpeedUnit})`} value={settings.alerts.windSpeed} onChange={(value) => updateAlert('windSpeed', value)} help="Notify when a forecast wind speed reaches this value." />
        <OptionalNumberSetting label="U.S. AQI" value={settings.alerts.usAqi} max={500} onChange={(value) => updateAlert('usAqi', value)} help="Notify when the current modelled AQI reaches this value." />
        <div className="setting-row"><span><strong>Browser notifications</strong><small>Notifications are checked while the app is open; no background delivery is promised.</small></span><button type="button" className="button button-quiet" onClick={enableNotifications}><Bell size={15} />{settings.alerts.browserNotifications ? 'Enabled' : 'Enable'}</button></div>
        {settings.alerts.browserNotifications && <p className="inline-confirm"><Check size={14} />Notification permission is enabled for this browser.</p>}
      </section>
    </div>
    <section className="settings-group"><h3>Privacy and data</h3><p className="field-note">City preferences and saved locations stay in this browser. Current device coordinates are used only after you request location access and are not added to favorites automatically.</p><p className="field-note">Weather and air-quality requests go to Open-Meteo. Map tiles are served by OpenStreetMap tile infrastructure and include required attribution.</p><div className="setting-row"><span><strong>Recent searches</strong><small>{location ? `Current location: ${location.name}` : 'No current location selected'}</small></span><button type="button" className="button button-quiet" onClick={clearRecentLocations}><RotateCcw size={15} />Clear recent</button></div></section>
    <section className="settings-group"><h3>Install SkyPulse</h3><div className="setting-row"><span><strong>{installed ? 'App installed' : 'Use SkyPulse as an app'}</strong><small>{installed ? 'SkyPulse is running in app mode.' : 'Install support depends on your browser. On iOS, use Share → Add to Home Screen.'}</small></span>{installPrompt && !installed && <button type="button" className="button button-primary" onClick={() => void installApp()}>Install app</button>}</div></section>
  </div>
}
