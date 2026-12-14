import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSun,
  Haze,
  Snowflake,
  Sun,
  Wind,
} from 'lucide-react'
import { normalizeConditionKey } from '@/utils/temperature'

const ICONS = {
  clear: Sun,
  'partly-cloudy': CloudSun,
  cloudy: Cloud,
  overcast: Cloud,
  rain: CloudRain,
  drizzle: CloudDrizzle,
  thunderstorm: CloudLightning,
  snow: Snowflake,
  fog: CloudFog,
  windy: Wind,
  haze: Haze,
}

/** Condition → Lucide icon. Color is inherited from the parent. */
export function WeatherIcon({ condition, size = 18, strokeWidth = 1.8, className }) {
  const Icon = ICONS[normalizeConditionKey(condition)] ?? Cloud
  return <Icon size={size} strokeWidth={strokeWidth} className={className} aria-hidden="true" />
}
