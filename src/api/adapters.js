/**
 * Response adapters.
 *
 * The FastAPI contract is not frozen yet, so every service normalizes the raw
 * payload into one internal shape. That gives the UI a stable vocabulary
 * (`temperature`, `humidity`, `issuedAt`, …) while letting the backend team use
 * either snake_case or camelCase, and lets us absorb a renamed field by editing
 * a single alias list instead of every component.
 */

import { normalizeConditionKey } from '@/utils/temperature'
import { CITIES } from '@/mock/cities'

const isObject = (value) => value !== null && typeof value === 'object'

export function pick(source, keys, fallback = undefined) {
  if (!isObject(source)) return fallback
  for (const key of keys) {
    const value = source[key]
    if (value !== undefined && value !== null && value !== '') return value
  }
  return fallback
}

function num(value, fallback = null) {
  if (value === null || value === undefined || value === '') return fallback
  const parsed = typeof value === 'number' ? value : Number(String(value).replace(/[^0-9eE+.-]/g, ''))
  return Number.isFinite(parsed) ? parsed : fallback
}

function str(value, fallback = '') {
  return value === null || value === undefined ? fallback : String(value)
}

function asArray(payload, keys = ['data', 'items', 'results']) {
  if (Array.isArray(payload)) return payload
  if (!isObject(payload)) return []
  for (const key of keys) {
    if (Array.isArray(payload[key])) return payload[key]
  }
  return []
}

/* -------------------------------------------------------------------------- */
/* Cities                                                                      */
/* -------------------------------------------------------------------------- */

function citySeed(raw, index) {
  const name = str(pick(raw, ['name', 'city', 'city_name'], `City ${index + 1}`))
  return CITIES.find(
    (city) => city.name.toLowerCase() === name.toLowerCase() || city.id === pick(raw, ['id', 'slug', 'city_id']),
  )
}

export function normalizeCity(raw, index = 0) {
  const seed = citySeed(raw, index)
  const name = str(pick(raw, ['name', 'city'], seed?.name ?? ''))
  const state = str(pick(raw, ['state', 'state_name', 'region'], seed?.state ?? ''))
  const stateCode = str(
    pick(raw, ['stateCode', 'state_code', 'state_abbr'], seed?.stateCode ?? state.slice(0, 2).toUpperCase()),
  )
  const id = str(
    pick(raw, ['id', 'city_id', 'slug'], seed?.id ?? `${name}-${stateCode}`.toLowerCase().replace(/[^a-z0-9]+/g, '-')),
  )

  return {
    id,
    name,
    state,
    stateCode,
    lat: num(pick(raw, ['lat', 'latitude'], seed?.lat), 39.5),
    lng: num(pick(raw, ['lng', 'lon', 'long', 'longitude'], seed?.lng), -98.35),
  }
}

export function normalizeCities(payload) {
  const list = asArray(payload, ['cities', 'data', 'items', 'results'])
  const normalized = list.map(normalizeCity)
  return normalized.length ? normalized : CITIES.map(({ id, name, state, stateCode, lat, lng }) => ({ id, name, state, stateCode, lat, lng }))
}

/* -------------------------------------------------------------------------- */
/* Current conditions                                                          */
/* -------------------------------------------------------------------------- */

export function normalizeReading(raw, index = 0) {
  const seed = citySeed(raw, index)
  const cityName = str(pick(raw, ['city', 'city_name', 'name'], seed?.name ?? 'Unknown'))
  const cityId = str(pick(raw, ['cityId', 'city_id', 'slug', 'id'], seed?.id ?? `city-${index}`))
  const temperature = num(pick(raw, ['temperature', 'temperatureC', 'temperature_c', 'temp', 'temp_c']), null)
  const humidity = num(pick(raw, ['humidity', 'relative_humidity', 'humidity_pct']), null)
  const windSpeed = num(pick(raw, ['windSpeed', 'wind_speed', 'wind_speed_mph', 'wind']), null)
  const feelsLike = num(pick(raw, ['feelsLike', 'feels_like', 'apparent_temperature', 'feels_like_c']), temperature)

  return {
    cityId,
    city: cityName,
    state: str(pick(raw, ['state', 'state_name', 'region'], seed?.state ?? '')),
    stateCode: str(pick(raw, ['stateCode', 'state_code', 'state_abbr'], seed?.stateCode ?? 'US')),
    lat: num(pick(raw, ['lat', 'latitude'], seed?.lat), 39.5),
    lng: num(pick(raw, ['lng', 'lon', 'longitude'], seed?.lng), -98.35),
    temperature,
    feelsLike,
    humidity,
    windSpeed,
    windDirection: str(pick(raw, ['windDirection', 'wind_direction', 'wind_deg'], '—')),
    condition: normalizeConditionKey(pick(raw, ['condition', 'conditions', 'weather', 'weather_condition', 'summary'], 'clear')),
    pressure: num(pick(raw, ['pressure', 'pressure_hpa', 'pressureMb']), null),
    visibility: num(pick(raw, ['visibility', 'visibility_km', 'visibility_km']), null),
    updatedAt: str(
      pick(raw, ['updatedAt', 'updated_at', 'observed_at', 'timestamp', 'time'], new Date().toISOString()),
    ),
  }
}

export function normalizeReadings(payload) {
  return asArray(payload, ['readings', 'current', 'cities', 'data', 'items']).map(normalizeReading)
}

/* -------------------------------------------------------------------------- */
/* Forecast                                                                    */
/* -------------------------------------------------------------------------- */

function normalizePrediction(raw, index) {
  const horizon = num(pick(raw, ['horizonHours', 'horizon_hours', 'hour', 'h', 'step'], index + 1), index + 1)
  const confidence = num(pick(raw, ['confidence', 'probability', 'score'], null))
  return {
    horizonHours: horizon,
    temperature: num(pick(raw, ['temperature', 'temperature_c', 'temp', 'value', 'prediction']), null),
    confidence: confidence !== null && confidence > 1 ? confidence / 100 : confidence,
    predictedAt: str(pick(raw, ['predictedAt', 'predicted_at', 'timestamp', 'target_time'], '')),
  }
}

export function normalizeForecast(payload) {
  if (!isObject(payload)) return null

  const rawPredictions = pick(payload, ['predictions', 'forecast', 'forecasts'], [])
  const predictionList = Array.isArray(rawPredictions)
    ? rawPredictions
    : isObject(rawPredictions)
      ? Object.entries(rawPredictions).map(([key, value]) =>
          isObject(value) ? { horizon_hours: key, ...value } : { horizon_hours: key, temperature: value },
        )
      : []

  const predictions = predictionList
    .map(normalizePrediction)
    .filter((prediction) => prediction.temperature !== null)
    .sort((a, b) => a.horizonHours - b.horizonHours)

  const currentRaw = pick(payload, ['current', 'current_weather', 'observation'], null)
  const current = isObject(currentRaw) ? normalizeReading(currentRaw) : null

  const actualList = asArray(pick(payload, ['actualHistory', 'actual_history', 'history', 'actuals'], []))
  const actualHistory = actualList
    .map((point, index) => ({
      timestamp: str(pick(point, ['timestamp', 'time', 'observed_at'], '')),
      temperature: num(pick(point, ['temperature', 'temperature_c', 'temp', 'value']), null),
      kind: 'actual',
      index,
    }))
    .filter((point) => point.temperature !== null)

  const modelRaw = pick(payload, ['model', 'model_info', 'ml_model'], null)
  const model = isObject(modelRaw)
    ? {
        name: str(pick(modelRaw, ['name', 'model_name'], 'Forecast model')),
        version: str(pick(modelRaw, ['version', 'model_version'], '—')),
        horizonHours: num(pick(modelRaw, ['horizonHours', 'horizon_hours', 'horizon'], 3), 3),
        trainedAt: str(pick(modelRaw, ['trainedAt', 'trained_at', 'last_trained'], '')),
        framework: str(pick(modelRaw, ['framework', 'runtime'], '')),
      }
    : null

  const cityRaw = pick(payload, ['city', 'location'], null)

  return {
    city: isObject(cityRaw)
      ? normalizeCity({ ...cityRaw, name: pick(cityRaw, ['name', 'city'], cityRaw) })
      : current
        ? normalizeCity(current)
        : null,
    generatedAt: str(pick(payload, ['generatedAt', 'generated_at', 'updated_at'], new Date().toISOString())),
    current,
    predictions,
    actualHistory,
    model,
  }
}

/* -------------------------------------------------------------------------- */
/* Historical                                                                  */
/* -------------------------------------------------------------------------- */

export function normalizeHistorical(payload, range) {
  if (!isObject(payload)) return null
  const rawPoints = asArray(pick(payload, ['points', 'data', 'history', 'records', 'series'], []))
  const points = rawPoints
    .map((point) => ({
      timestamp: str(pick(point, ['timestamp', 'time', 'observed_at', 'date'], '')),
      temperature: num(pick(point, ['temperature', 'temperature_c', 'temp', 'value']), null),
      humidity: num(pick(point, ['humidity', 'relative_humidity']), null),
      windSpeed: num(pick(point, ['windSpeed', 'wind_speed', 'wind']), null),
      condition: normalizeConditionKey(pick(point, ['condition', 'weather', 'conditions'], 'clear')),
      precipitation: num(pick(point, ['precipitation', 'precip', 'rain_mm']), 0),
    }))
    .filter((point) => point.timestamp && point.temperature !== null)

  const temps = points.map((point) => point.temperature)
  const summaryRaw = pick(payload, ['summary', 'stats', 'statistics'], {})
  const average = (values) =>
    values.length ? Math.round((values.reduce((sum, value) => sum + value, 0) / values.length) * 10) / 10 : null
  const countConditions = points.reduce((accumulator, point) => {
    accumulator[point.condition] = (accumulator[point.condition] ?? 0) + 1
    return accumulator
  }, {})
  const dominant = Object.entries(countConditions).sort((a, b) => b[1] - a[1])[0]?.[0]

  return {
    city: (() => {
      const cityRaw = pick(payload, ['city', 'location'], null)
      if (isObject(cityRaw)) return normalizeCity(cityRaw)
      if (typeof cityRaw === 'string') return { ...normalizeCity({ name: cityRaw }), name: cityRaw }
      return null
    })(),
    range: str(pick(payload, ['range'], range), range),
    rangeLabel: str(pick(payload, ['rangeLabel', 'range_label'], range), range),
    granularity: str(pick(payload, ['granularity', 'interval'], 'hourly'), 'hourly'),
    generatedAt: str(pick(payload, ['generatedAt', 'generated_at'], new Date().toISOString())),
    points,
    summary: {
      avgTemperature: num(pick(summaryRaw, ['avgTemperature', 'avg_temperature', 'mean'], average(temps)), average(temps)),
      minTemperature: num(pick(summaryRaw, ['minTemperature', 'min_temperature', 'min'], temps.length ? Math.min(...temps) : null), null),
      maxTemperature: num(pick(summaryRaw, ['maxTemperature', 'max_temperature', 'max'], temps.length ? Math.max(...temps) : null), null),
      avgHumidity: num(pick(summaryRaw, ['avgHumidity', 'avg_humidity'], average(points.map((point) => point.humidity).filter((value) => value !== null))), null),
      avgWindSpeed: num(pick(summaryRaw, ['avgWindSpeed', 'avg_wind_speed', 'wind'], average(points.map((point) => point.windSpeed).filter((value) => value !== null))), null),
      totalPrecipitation: num(pick(summaryRaw, ['totalPrecipitation', 'total_precipitation'], points.reduce((sum, point) => sum + (point.precipitation ?? 0), 0)), 0),
      dominantCondition: normalizeConditionKey(pick(summaryRaw, ['dominantCondition', 'dominant_condition'], dominant ?? 'clear')),
      samples: num(pick(summaryRaw, ['samples', 'count'], points.length), points.length),
    },
  }
}

/* -------------------------------------------------------------------------- */
/* Alerts                                                                      */
/* -------------------------------------------------------------------------- */

const SEVERITY_ALIASES = {
  critical: 'critical',
  severe: 'critical',
  extreme: 'critical',
  high: 'high',
  major: 'high',
  medium: 'medium',
  moderate: 'medium',
  low: 'low',
  minor: 'low',
  advisory: 'low',
}

const STATUS_ALIASES = {
  active: 'active',
  open: 'active',
  ongoing: 'active',
  monitoring: 'monitoring',
  watch: 'monitoring',
  resolved: 'resolved',
  closed: 'resolved',
  expired: 'resolved',
}

export function normalizeAlert(raw, index = 0) {
  const cityName = str(pick(raw, ['city', 'city_name', 'location', 'area'], 'Unknown'))
  const cityId = str(pick(raw, ['cityId', 'city_id', 'location_id'], ''))
  const seed = cityId ? CITIES.find((city) => city.id === cityId) : CITIES.find((city) => city.name === cityName)
  const severity = SEVERITY_ALIASES[String(pick(raw, ['severity', 'level', 'priority'], 'low')).toLowerCase()] ?? 'low'
  const status = STATUS_ALIASES[String(pick(raw, ['status', 'state'], 'active')).toLowerCase()] ?? 'active'

  return {
    id: str(pick(raw, ['id', 'alert_id'], `alert-${index}`)),
    cityId: cityId || seed?.id || '',
    city: cityName,
    state: str(pick(raw, ['state', 'state_name'], seed?.state ?? '')),
    stateCode: str(pick(raw, ['stateCode', 'state_code'], seed?.stateCode ?? '')),
    severity,
    status,
    title: str(pick(raw, ['title', 'headline', 'event', 'name'], 'Weather alert')),
    description: str(pick(raw, ['description', 'message', 'details', 'summary'], '')),
    issuedAt: str(pick(raw, ['issuedAt', 'issued_at', 'timestamp', 'created_at', 'time'], new Date().toISOString())),
    source: str(pick(raw, ['source', 'provider'], 'API')),
  }
}

export function normalizeAlerts(payload) {
  return asArray(payload, ['alerts', 'data', 'items', 'results']).map(normalizeAlert)
}
