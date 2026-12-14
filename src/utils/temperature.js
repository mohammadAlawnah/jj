/**
 * Temperature scale shared by map markers, badges, charts and summary cards.
 * Bucket edges are in Celsius because the backend contract is metric; display
 * conversion happens in `format.js`.
 */

const SCALE = [
  { max: -5, color: '#7dd3fc', tone: 'freezing', label: 'Freezing' },
  { max: 5, color: '#60a5fa', tone: 'cold', label: 'Cold' },
  { max: 15, color: '#38bdf8', tone: 'cool', label: 'Cool' },
  { max: 23, color: '#22c55e', tone: 'mild', label: 'Mild' },
  { max: 29, color: '#facc15', tone: 'warm', label: 'Warm' },
  { max: 35, color: '#f97316', tone: 'hot', label: 'Hot' },
  { max: Infinity, color: '#ef4444', tone: 'extreme', label: 'Extreme' },
]

export function temperatureScaleEntry(celsius) {
  if (celsius === null || celsius === undefined || Number.isNaN(Number(celsius))) {
    return { color: '#64748b', tone: 'unknown', label: 'Unknown' }
  }
  const value = Number(celsius)
  return SCALE.find((entry) => value < entry.max) ?? SCALE[SCALE.length - 1]
}

export function temperatureColor(celsius) {
  return temperatureScaleEntry(celsius).color
}

export function temperatureLabel(celsius) {
  return temperatureScaleEntry(celsius).label
}

/** Gradient stops for charts that want the full scale. */
export const TEMPERATURE_GRADIENT = SCALE.map((entry) => entry.color).slice(0, -1)

export const TEMPERATURE_LEGEND = [
  { label: '< -5°C', color: '#7dd3fc' },
  { label: '-5 to 5°C', color: '#60a5fa' },
  { label: '5 to 15°C', color: '#38bdf8' },
  { label: '15 to 23°C', color: '#22c55e' },
  { label: '23 to 29°C', color: '#facc15' },
  { label: '29 to 35°C', color: '#f97316' },
  { label: '> 35°C', color: '#ef4444' },
]

/** Condition metadata: single source of truth for labels, tones, icon keys. */
const CONDITION_META = {
  clear: { label: 'Clear', icon: 'sun', tone: 'warning' },
  'partly-cloudy': { label: 'Partly cloudy', icon: 'cloud-sun', tone: 'accent' },
  cloudy: { label: 'Cloudy', icon: 'cloud', tone: 'muted' },
  overcast: { label: 'Overcast', icon: 'cloud', tone: 'muted' },
  rain: { label: 'Rain', icon: 'cloud-rain', tone: 'cold' },
  drizzle: { label: 'Drizzle', icon: 'cloud-drizzle', tone: 'cold' },
  thunderstorm: { label: 'Thunderstorm', icon: 'cloud-lightning', tone: 'warning' },
  snow: { label: 'Snow', icon: 'snowflake', tone: 'cold' },
  fog: { label: 'Fog', icon: 'cloud-fog', tone: 'muted' },
  windy: { label: 'Windy', icon: 'wind', tone: 'accent' },
  haze: { label: 'Haze', icon: 'haze', tone: 'muted' },
}

export const CONDITION_KEYS = Object.keys(CONDITION_META)

export function normalizeConditionKey(condition) {
  if (!condition) return 'clear'
  const value = String(condition).trim().toLowerCase().replace(/[\s_]+/g, '-')
  if (CONDITION_META[value]) return value
  if (value.includes('thunder')) return 'thunderstorm'
  if (value.includes('drizzle')) return 'drizzle'
  if (value.includes('rain') || value.includes('shower')) return 'rain'
  if (value.includes('snow') || value.includes('sleet')) return 'snow'
  if (value.includes('fog') || value.includes('mist')) return 'fog'
  if (value.includes('wind') || value.includes('gust')) return 'windy'
  if (value.includes('part')) return 'partly-cloudy'
  if (value.includes('cloud') || value.includes('overcast')) return 'cloudy'
  if (value.includes('haze') || value.includes('smoke') || value.includes('dust')) return 'haze'
  return 'clear'
}

export function conditionMeta(condition) {
  return CONDITION_META[normalizeConditionKey(condition)]
}

export function conditionLabel(condition) {
  return conditionMeta(condition).label
}

export function conditionTone(condition) {
  return conditionMeta(condition).tone
}
