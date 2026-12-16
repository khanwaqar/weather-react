import { CircleMarker, MapContainer, Popup, TileLayer, Tooltip } from 'react-leaflet'
import { useQueries } from '@tanstack/react-query'
import { airQualityQueryOptions, weatherQueryOptions } from '../../hooks/useWeather'
import type { AirQualitySnapshot, Location, WeatherSnapshot, WeatherUnits } from '../../types/weather'
import { describeUsAqi } from '../../utils/airQuality'
import { formatTemperature } from '../../utils/format'
import { describeWeather } from '../../utils/weatherCodes'

export type MapLayer = 'temperature' | 'rain' | 'aqi'

interface MapCanvasProps {
  locations: Location[]
  selectedId?: string
  units: WeatherUnits
  layer: MapLayer
}

function markerLabel(layer: MapLayer, weather: WeatherSnapshot | undefined, air: AirQualitySnapshot | undefined, units: WeatherUnits): string {
  if (layer === 'aqi') return air?.current.usAqi == null ? 'AQI —' : `AQI ${Math.round(air.current.usAqi)}`
  if (layer === 'rain') return weather?.daily?.[0] ? `Rain ${Math.round(weather.daily[0].precipitationProbabilityMax)}%` : 'Rain —'
  return weather?.current ? formatTemperature(weather.current.temperature, units.temperature) : '—'
}

export default function MapCanvas({ locations, selectedId, units, layer }: MapCanvasProps) {
  const weatherQueries = useQueries({ queries: locations.map((location) => weatherQueryOptions(location, units)) })
  const airQueries = useQueries({ queries: locations.map((location) => airQualityQueryOptions(location)) })
  const selected = locations.find((location) => location.id === selectedId) || locations[0]

  return <div className="map-frame" role="region" aria-label="Interactive weather map">
    <MapContainer key={selected?.id || 'map'} center={selected ? [selected.latitude, selected.longitude] : [33.6844, 73.0479]} zoom={5} scrollWheelZoom={false}>
      <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      {locations.map((location, index) => {
        const weather = weatherQueries[index].data
        const air = airQueries[index].data
        const aqi = describeUsAqi(air?.current.usAqi)
        const isSelected = location.id === selectedId
        const color = layer === 'aqi' ? aqi?.color || '#8397af' : isSelected ? '#38a9f4' : '#8bb4d4'
        return <CircleMarker key={location.id} center={[location.latitude, location.longitude]} radius={isSelected ? 12 : 8} pathOptions={{ color, fillColor: color, fillOpacity: .78, weight: 2 }}>
          <Tooltip direction="top" offset={[0, -9]}>{location.name}: {markerLabel(layer, weather, air, units)}</Tooltip>
          <Popup><strong>{location.name}{location.country ? `, ${location.country}` : ''}</strong><br />{weather ? describeWeather(weather.current.weatherCode).label : 'Loading weather'}<br />{markerLabel(layer, weather, air, units)}{air?.current.usAqi != null && <><br />Modelled US AQI: {Math.round(air.current.usAqi)} ({aqi?.level})</>}<br /><small>Forecast/model estimate</small></Popup>
        </CircleMarker>
      })}
    </MapContainer>
  </div>
}
