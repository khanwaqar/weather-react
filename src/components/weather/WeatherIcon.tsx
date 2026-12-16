import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSnow,
  CloudSun,
  Moon,
  Sun,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { describeWeather } from '../../utils/weatherCodes'

interface WeatherIconProps {
  code: number
  isDay?: boolean
  size?: number
  className?: string
}

const ICONS: Record<string, LucideIcon> = {
  clear: Sun,
  clouds: CloudSun,
  fog: CloudFog,
  drizzle: CloudDrizzle,
  rain: CloudRain,
  snow: CloudSnow,
  storm: CloudLightning,
  unknown: Cloud,
}

export default function WeatherIcon({ code, isDay = true, size = 36, className }: WeatherIconProps) {
  const weather = describeWeather(code)
  const Icon = weather.kind === 'clear' && !isDay ? Moon : ICONS[weather.kind]
  return <Icon aria-hidden="true" size={size} strokeWidth={1.6} className={className} />
}
