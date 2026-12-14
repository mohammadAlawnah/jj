import { CITIES, findCity } from './cities'

/**
 * Deterministic demonstration data.
 *
 * The generator is seeded by city + time bucket so that the map, cards and
 * charts agree with each other while the dashboard is running, and so a reload
 * does not shuffle every number. It is intentionally isolated in `src/mock/`:
 * nothing here is imported by a component, only by the mock provider which the
 * API layer calls when `VITE_USE_MOCK_DATA=true`.
 */

const HOUR = 3600 * 1000
const DAY = 24 * HOUR

export function hashString(value) {
  let hash = 2166136261
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

export function mulberry32(seed) {
  let state = seed >>> 0
  return function random() {
    state += 0x6d2b79f5
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function randomFor(...parts) {
  return mulberry32(hashString(parts.join('|')))
}

function round(value, digits = 1) {
  const factor = 10 ** digits
  return Math.round(value * factor) / factor
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value))
}

/** Diurnal temperature swing — coldest ~05:00, warmest ~15:00. */
function diurnalOffset(date) {
  const hour = date.getHours() + date.getMinutes() / 60
  return Math.sin(((hour - 9) / 24) * Math.PI * 2) * 2.6
}

const CONDITION_POOLS = {
  winter: ['clear', 'partly-cloudy', 'cloudy', 'snow', 'windy', 'fog', 'overcast'],
  mild: ['clear', 'partly-cloudy', 'cloudy', 'rain', 'windy', 'overcast', 'fog'],
  warm: ['clear', 'partly-cloudy', 'cloudy', 'rain', 'thunderstorm', 'windy', 'haze'],
}

function conditionPool(temperature) {
  if (temperature < 3) return CONDITION_POOLS.winter
  if (temperature > 24) return CONDITION_POOLS.warm
  return CONDITION_POOLS.mild
}

function pickCondition(random, temperature) {
  const pool = conditionPool(temperature)
  const roll = random()
  if (roll < 0.32) return pool[0]
  if (roll < 0.55) return pool[1]
  if (roll < 0.72) return pool[2]
  if (roll < 0.82) return pool[3]
  if (roll < 0.9) return pool[4]
  if (roll < 0.96) return pool[5]
  return pool[6]
}

function feelsLike(temperature, windSpeed, humidity) {
  if (temperature <= 10) {
    const chill = 13.12 + 0.6215 * temperature - 11.37 * Math.pow(windSpeed, 0.16) + 0.3965 * temperature * Math.pow(windSpeed, 0.16)
    return round(Math.min(temperature, chill), 1)
  }
  if (temperature >= 24) {
    return round(temperature + Math.max(0, (humidity - 45) * 0.045), 1)
  }
  return round(temperature - windSpeed * 0.06, 1)
}

/** A single current reading for a city at a given moment. */
export function buildReading(city, now = Date.now()) {
  const date = new Date(now)
  const hourBucket = Math.floor(now / HOUR)
  const random = randomFor(city.id, 'current', hourBucket)
  const dayRandom = randomFor(city.id, 'day', new Date(now).toDateString())

  const dailyShift = (dayRandom() - 0.5) * 5
  const hourNoise = (random() - 0.5) * 1.6
  const temperature = round(city.baselineC + dailyShift + diurnalOffset(date) + hourNoise, 1)
  const humidity = Math.round(
    clamp(58 + city.humidityBias - (temperature - city.baselineC) * 2.4 + (random() - 0.5) * 14, 24, 96),
  )
  const windSpeed = round(clamp(5 + random() * 14 + (city.humidityBias > 8 ? 2 : 0), 2, 32), 1)
  const condition = pickCondition(random, temperature)
  const pressure = Math.round(1009 + random() * 15)
  const visibility = round(clamp(16 - (condition === 'fog' ? 9 : 0) - (condition === 'snow' ? 3 : 0) - random() * 2, 1.5, 16), 1)

  return {
    cityId: city.id,
    city: city.name,
    state: city.state,
    stateCode: city.stateCode,
    lat: city.lat,
    lng: city.lng,
    temperature,
    feelsLike: feelsLike(temperature, windSpeed, humidity),
    humidity,
    windSpeed,
    windDirection: ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][Math.floor(random() * 8)],
    condition,
    pressure,
    visibility,
    updatedAt: new Date(now - Math.floor(random() * 90) * 1000).toISOString(),
  }
}

export function buildAllReadings(now = Date.now()) {
  return CITIES.map((city) => buildReading(city, now))
}

export function buildForecast(cityId, now = Date.now()) {
  const city = findCity(cityId)
  if (!city) return null

  const current = buildReading(city, now)
  const random = randomFor(city.id, 'forecast', Math.floor(now / HOUR))

  const actualHistory = Array.from({ length: 6 }, (_, index) => {
    const timestamp = now - (5 - index) * HOUR
    const reading = buildReading(city, timestamp)
    return {
      timestamp: new Date(timestamp).toISOString(),
      temperature: reading.temperature,
      kind: 'actual',
    }
  })
  // Anchor the last actual point to the current reading so the lines join cleanly.
  actualHistory[actualHistory.length - 1] = {
    timestamp: current.updatedAt,
    temperature: current.temperature,
    kind: 'actual',
  }

  const confidences = [0.94, 0.87, 0.79]
  const drift = (random() - 0.45) * 0.9
  const predictions = [1, 2, 3].map((horizon, index) => {
    const wobble = (random() - 0.5) * 0.6
    return {
      horizonHours: horizon,
      temperature: round(current.temperature + drift * horizon + wobble, 1),
      confidence: confidences[index],
      predictedAt: new Date(now + horizon * HOUR).toISOString(),
    }
  })

  return {
    city: {
      id: city.id,
      name: city.name,
      state: city.state,
      stateCode: city.stateCode,
      lat: city.lat,
      lng: city.lng,
    },
    generatedAt: new Date(now).toISOString(),
    current,
    actualHistory,
    predictions,
    model: {
      name: 'WeatherSense TemperatureNet',
      version: '1.4.2',
      horizonHours: 3,
      trainedAt: new Date(now - 11 * DAY).toISOString(),
      framework: 'Spark MLlib · Gradient Boosted Trees',
    },
  }
}

export const HISTORY_RANGES = ['24h', '7d', '30d', '90d']

const RANGE_CONFIG = {
  '24h': { points: 24, stepMs: HOUR, label: 'Last 24 hours', granularity: 'hourly' },
  '7d': { points: 56, stepMs: 3 * HOUR, label: 'Last 7 days', granularity: '3-hourly' },
  '30d': { points: 30, stepMs: DAY, label: 'Last 30 days', granularity: 'daily' },
  '90d': { points: 90, stepMs: DAY, label: 'Last 90 days', granularity: 'daily' },
}

export function rangeConfig(range) {
  return RANGE_CONFIG[range] ?? RANGE_CONFIG['24h']
}

export function buildHistorical(cityId, range = '24h', now = Date.now()) {
  const city = findCity(cityId)
  if (!city) return null
  const settings = rangeConfig(range)
  const random = randomFor(city.id, 'history', range)
  const current = buildReading(city, now)

  const points = Array.from({ length: settings.points }, (_, index) => {
    const timestamp = now - (settings.points - 1 - index) * settings.stepMs
    const date = new Date(timestamp)
    const dayRandom = randomFor(city.id, 'day', date.toDateString())
    const dailyShift = (dayRandom() - 0.5) * 4
    const noise = (random() - 0.5) * 2.2
    const seasonalDrift = settings.stepMs >= DAY ? (random() - 0.5) * 5 : 0
    const temperature = round(city.baselineC + dailyShift + seasonalDrift + diurnalOffset(date) + noise, 1)
    const humidity = Math.round(
      clamp(60 + city.humidityBias - (temperature - city.baselineC) * 2.1 + (random() - 0.5) * 15, 22, 97),
    )
    const windSpeed = round(clamp(4 + random() * 16, 1, 34), 1)
    return {
      timestamp: date.toISOString(),
      temperature,
      humidity,
      windSpeed,
      condition: pickCondition(random, temperature),
      precipitation: round(Math.max(0, (random() - 0.68) * 14), 1),
    }
  })

  // Keep the series ending on the live reading.
  points[points.length - 1] = {
    ...points[points.length - 1],
    timestamp: current.updatedAt,
    temperature: current.temperature,
    humidity: current.humidity,
    windSpeed: current.windSpeed,
    condition: current.condition,
  }

  const temperatures = points.map((point) => point.temperature)
  const conditionCounts = points.reduce((accumulator, point) => {
    accumulator[point.condition] = (accumulator[point.condition] ?? 0) + 1
    return accumulator
  }, {})
  const dominantCondition = Object.entries(conditionCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'clear'
  const average = (values) => round(values.reduce((sum, value) => sum + value, 0) / values.length, 1)

  return {
    city: {
      id: city.id,
      name: city.name,
      state: city.state,
      stateCode: city.stateCode,
    },
    range,
    rangeLabel: settings.label,
    granularity: settings.granularity,
    generatedAt: new Date(now).toISOString(),
    points,
    summary: {
      avgTemperature: average(temperatures),
      minTemperature: round(Math.min(...temperatures), 1),
      maxTemperature: round(Math.max(...temperatures), 1),
      avgHumidity: Math.round(average(points.map((point) => point.humidity))),
      avgWindSpeed: average(points.map((point) => point.windSpeed)),
      totalPrecipitation: round(points.reduce((sum, point) => sum + point.precipitation, 0), 1),
      dominantCondition,
      samples: points.length,
    },
  }
}

const ALERT_TEMPLATES = [
  {
    id: 'alert-winter-storm-minneapolis',
    cityId: 'minneapolis-mn',
    severity: 'critical',
    status: 'active',
    title: 'Winter storm warning',
    description:
      'Heavy snow and blowing wind expected through the evening. Accumulations of 15–25 cm with visibility below 1 km at times. Avoid non-essential travel.',
    issuedMinutesAgo: 42,
  },
  {
    id: 'alert-flood-watch-houston',
    cityId: 'houston-tx',
    severity: 'high',
    status: 'active',
    title: 'Flash flood watch',
    description:
      'Slow-moving thunderstorms may produce 50–75 mm of rain in under three hours. Low-lying roads and underpasses are prone to rapid flooding.',
    issuedMinutesAgo: 96,
  },
  {
    id: 'alert-wind-advisory-chicago',
    cityId: 'chicago-il',
    severity: 'high',
    status: 'active',
    title: 'High wind advisory',
    description:
      'Sustained winds of 45 km/h with gusts to 80 km/h along the lakefront. Secure loose objects and expect delays on exposed bridges.',
    issuedMinutesAgo: 158,
  },
  {
    id: 'alert-fog-seattle',
    cityId: 'seattle-wa',
    severity: 'medium',
    status: 'active',
    title: 'Dense fog advisory',
    description:
      'Visibility reduced to 400 m in patches across the metro area, improving after mid-morning. Reduce speed and use low-beam headlights.',
    issuedMinutesAgo: 210,
  },
  {
    id: 'alert-heat-miami',
    cityId: 'miami-fl',
    severity: 'medium',
    status: 'monitoring',
    title: 'Elevated heat index',
    description:
      'Heat index values near 33°C with high humidity. Hydration breaks recommended for outdoor workers during the afternoon peak.',
    issuedMinutesAgo: 265,
  },
  {
    id: 'alert-thunderstorm-dallas',
    cityId: 'dallas-tx',
    severity: 'high',
    status: 'active',
    title: 'Severe thunderstorm warning',
    description:
      'Storms capable of 25 mm hail and wind gusts to 95 km/h tracking east across the metroplex. Move vehicles under cover.',
    issuedMinutesAgo: 28,
  },
  {
    id: 'alert-freeze-phoenix',
    cityId: 'phoenix-az',
    severity: 'low',
    status: 'monitoring',
    title: 'Overnight freeze watch',
    description:
      'Temperatures near 0°C expected in outlying valleys before sunrise. Protect sensitive vegetation and exposed irrigation lines.',
    issuedMinutesAgo: 380,
  },
  {
    id: 'alert-snow-boston',
    cityId: 'boston-ma',
    severity: 'medium',
    status: 'resolved',
    title: 'Snow squall advisory',
    description:
      'Brief burst of heavy snow reduced visibility across the city. Conditions have improved and road treatment is complete.',
    issuedMinutesAgo: 620,
  },
  {
    id: 'alert-wind-denver',
    cityId: 'denver-co',
    severity: 'low',
    status: 'resolved',
    title: 'Wind advisory lifted',
    description:
      'Downslope winds have weakened below advisory thresholds. No further impacts expected along the front range.',
    issuedMinutesAgo: 1440,
  },
]

export function buildAlerts(now = Date.now()) {
  return ALERT_TEMPLATES.map((template) => {
    const city = findCity(template.cityId)
    return {
      id: template.id,
      cityId: city.id,
      city: city.name,
      state: city.state,
      stateCode: city.stateCode,
      severity: template.severity,
      status: template.status,
      title: template.title,
      description: template.description,
      issuedAt: new Date(now - template.issuedMinutesAgo * 60000).toISOString(),
      source: 'NWS feed · demonstration',
    }
  }).sort((a, b) => new Date(b.issuedAt).getTime() - new Date(a.issuedAt).getTime())
}

/* -------------------------------------------------------------------------- */
/* Monitoring                                                                  */
/* -------------------------------------------------------------------------- */

function buildSeries(points, { base, spread, seed, intervalMs = 5 * 60000, now }) {
  const random = randomFor(seed, Math.floor(now / 60000))
  return Array.from({ length: points }, (_, index) => {
    const timestamp = now - (points - 1 - index) * intervalMs
    const wave = Math.sin((index / points) * Math.PI * 2.2) * spread * 0.45
    return {
      timestamp: new Date(timestamp).toISOString(),
      value: Math.round(base + wave + (random() - 0.5) * spread),
    }
  })
}

export function buildKafkaMetrics(now = Date.now()) {
  const random = randomFor('kafka', Math.floor(now / 60000))
  const throughput = 3600 + Math.round(random() * 1200)
  const messagesReceived = 14_820_000 + Math.floor((now % DAY) / 60000) * throughput
  const messagesProcessed = messagesReceived - Math.round(120 + random() * 90)

  return {
    status: 'operational',
    updatedAt: new Date(now).toISOString(),
    topics: ['weather.raw', 'weather.enriched', 'weather.alerts'],
    partitions: 12,
    messagesReceived,
    messagesProcessed,
    throughputPerSecond: throughput,
    consumerLag: Math.round(80 + random() * 140),
    lastMessageAt: new Date(now - 1200).toISOString(),
    throughputSeries: buildSeries(24, { base: throughput, spread: 900, seed: 'kafka-series', now }),
  }
}

export function buildSparkMetrics(now = Date.now()) {
  const random = randomFor('spark', Math.floor(now / 60000))
  const jobsExecuted = 1284 + Math.floor((now % DAY) / (5 * 60000))
  const failed = 6 + Math.floor(random() * 3)
  const completed = jobsExecuted - failed

  return {
    status: 'operational',
    updatedAt: new Date(now).toISOString(),
    application: 'weathersense-streaming',
    jobsExecuted,
    completedJobs: completed,
    failedJobs: failed,
    avgProcessingMs: Math.round(1620 + random() * 380),
    recordsProcessed: 61_400_000 + Math.floor((now % DAY) / 60000) * 4200,
    lastRunAt: new Date(now - 4 * 60000).toISOString(),
    batchIntervalSeconds: 60,
    series: buildSeries(24, { base: 1600, spread: 520, seed: 'spark-series', now }),
  }
}

export function buildBloomFilterMetrics(now = Date.now()) {
  const random = randomFor('bloom', Math.floor(now / 60000))
  const totalLookups = 3_240_000 + Math.floor((now % DAY) / 60000) * 720
  const positiveMatches = Math.round(totalLookups * 0.083)
  const negativeMatches = totalLookups - positiveMatches
  const falsePositiveRate = 0.0084 + random() * 0.0016
  const bitsAllocated = 26_000_000
  const itemsInserted = 2_640_000

  return {
    status: 'operational',
    updatedAt: new Date(now).toISOString(),
    totalLookups,
    positiveMatches,
    negativeMatches,
    falsePositiveRate: round(falsePositiveRate * 100, 3),
    targetFalsePositiveRate: 1,
    falsePositives: Math.round((negativeMatches * falsePositiveRate) / (1 - falsePositiveRate)),
    itemsInserted,
    bitsAllocated,
    hashFunctions: 7,
    memoryUsageMb: round((bitsAllocated / 8 / 1024 / 1024) * 1.08, 2),
    lastRebuiltAt: new Date(now - 9 * HOUR).toISOString(),
  }
}

export function buildMlMetrics(now = Date.now()) {
  const random = randomFor('ml', Math.floor(now / 60000))
  const requests = 52_800 + Math.floor((now % DAY) / 60000) * 14

  return {
    status: 'operational',
    updatedAt: new Date(now).toISOString(),
    modelName: 'WeatherSense TemperatureNet',
    modelVersion: '1.4.2',
    framework: 'Spark MLlib · GBT',
    predictionRequests: requests,
    avgLatencyMs: round(34 + random() * 12, 1),
    p95LatencyMs: round(78 + random() * 20, 1),
    lastPredictionAt: new Date(now - 9 * 1000).toISOString(),
    lastTrainedAt: new Date(now - 11 * DAY).toISOString(),
    metrics: {
      mae: round(1.32 + random() * 0.18, 2),
      rmse: round(1.94 + random() * 0.22, 2),
      r2: round(0.92 + random() * 0.03, 3),
      accuracyWithin2C: round(88.5 + random() * 2.4, 1),
    },
  }
}

export function buildPipelineStatus(now = Date.now()) {
  return {
    updatedAt: new Date(now).toISOString(),
    stages: [
      { id: 'ingest', label: 'Ingest', status: 'operational', detail: '20 city feeds' },
      { id: 'kafka', label: 'Kafka', status: 'operational', detail: '3 topics · 12 partitions' },
      { id: 'spark', label: 'Spark', status: 'operational', detail: '60 s micro-batch' },
      { id: 'bloom', label: 'Bloom filter', status: 'operational', detail: '0.9% FP rate' },
      { id: 'api', label: 'FastAPI', status: 'degraded', detail: 'Demonstration endpoint' },
      { id: 'ui', label: 'Dashboard', status: 'operational', detail: 'Mock provider' },
    ],
  }
}
