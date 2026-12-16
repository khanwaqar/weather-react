import { lazy, Suspense, useState } from 'react'
import { useShallow } from 'zustand/react/shallow'
import { Layers, MapPin } from 'lucide-react'
import LocationSearch from '../components/weather/LocationSearch'
import { LoadingPanel } from '../components/ui/StatePanel'
import { useLocationStore } from '../stores/locationStore'
import { useSettingsStore } from '../stores/settingsStore'
import type { Location } from '../types/weather'
import type { MapLayer } from '../components/maps/MapCanvas'

const MapCanvas = lazy(() => import('../components/maps/MapCanvas'))

export default function MapPage() {
  const selectedLocation = useLocationStore((state) => state.selectedLocation)
  const setSelectedLocation = useLocationStore((state) => state.setSelectedLocation)
  const favorites = useLocationStore((state) => state.favorites)
  const [layer, setLayer] = useState<MapLayer>('temperature')
  const units = useSettingsStore(useShallow((state) => ({ temperature: state.temperatureUnit, wind: state.windSpeedUnit, precipitation: state.precipitationUnit })))
  const locations = [selectedLocation, ...favorites].filter((item): item is Location => Boolean(item)).filter((item, index, all) => all.findIndex((candidate) => candidate.id === item.id) === index).slice(0, 5)

  return <div className="section-stack">
    <div className="dashboard-heading"><div><span className="eyebrow">WEATHER MAP</span><h1 className="page-title">Your places, on the map.</h1><p className="page-subtitle">OpenStreetMap with SkyPulse weather markers for your selected city and saved places.</p></div><LocationSearch currentLocation={selectedLocation} onSelect={setSelectedLocation} compact /></div>
    <div className="map-toolbar"><span className="map-toolbar-title"><Layers size={16} /> Marker layer</span><div className="segmented-control" role="group" aria-label="Map marker data layer">{(['temperature', 'rain', 'aqi'] as MapLayer[]).map((value) => <button type="button" key={value} className={layer === value ? 'active' : ''} aria-pressed={layer === value} onClick={() => setLayer(value)}>{value === 'temperature' ? 'Temperature' : value === 'rain' ? 'Rain chance' : 'US AQI'}</button>)}</div></div>
    <Suspense fallback={<div className="map-frame"><LoadingPanel label="Loading the interactive map" /></div>}>
      <MapCanvas locations={locations} selectedId={selectedLocation?.id} units={units} layer={layer} />
    </Suspense>
    <div className="map-legend"><span><i className="map-dot" />Selected location</span><span><i className="map-dot rain" />Saved places</span><span>Marker values use available forecast or modelled AQI data</span></div>
    <p className="source-note"><MapPin size={12} /> Map tiles © OpenStreetMap contributors. SkyPulse does not provide road conditions or official warnings.</p>
  </div>
}
