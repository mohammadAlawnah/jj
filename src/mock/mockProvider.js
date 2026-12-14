import { CITIES } from './cities'
import {
  buildMlMetrics,
  buildAllReadings,
  buildAlerts,
  buildBloomFilterMetrics,
  buildForecast,
  buildHistorical,
  buildKafkaMetrics,
  buildSparkMetrics,
  rangeConfig,
} from './generator'

/**
 * Mock provider — the only module the API layer touches when
 * `VITE_USE_MOCK_DATA=true`. It mimics network latency so loading states,
 * skeletons and error boundaries can be exercised exactly as they will be
 * against FastAPI.
 */

const clone = (value) => (value === undefined ? value : structuredClone(value))

function delay(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms)
  })
}

async function simulateNetwork(payload, { min = 220, max = 520 } = {}) {
  await delay(min + Math.random() * (max - min))
  return clone(payload)
}

/**
 * One snapshot per 30-second window. Pages mounting together therefore see the
 * same numbers instead of three slightly different realities.
 */
let snapshotCache = { bucket: 0, data: null }

function snapshot() {
  const bucket = Math.floor(Date.now() / 30000)
  if (snapshotCache.bucket !== bucket || !snapshotCache.data) {
    const now = Date.now()
    const readings = buildAllReadings(now)
    snapshotCache = {
      bucket,
      data: {
        now,
        readings,
        alerts: buildAlerts(now),
      },
    }
  }
  return snapshotCache.data
}

export const mockProvider = {
  async getCities() {
    return simulateNetwork(
      CITIES.map(({ id, name, state, stateCode, lat, lng }) => ({
        id,
        name,
        state,
        stateCode,
        lat,
        lng,
      })),
      { min: 120, max: 260 },
    )
  },

  async getCurrentWeather() {
    return simulateNetwork(snapshot().readings)
  },

  async getCityWeather(cityId) {
    const reading = snapshot().readings.find((item) => item.cityId === cityId)
    if (!reading) return null
    return simulateNetwork(reading)
  },

  async getForecast(cityId) {
    const forecast = buildForecast(cityId)
    if (!forecast) return null
    return simulateNetwork(forecast)
  },

  async getHistorical(cityId, range = '24h') {
    if (!rangeConfig(range)) return null
    const historical = buildHistorical(cityId, range)
    if (!historical) return null
    return simulateNetwork(historical)
  },

  async getAlerts(filters = {}) {
    const alerts = snapshot().alerts.filter((alert) => {
      if (filters.severity && filters.severity !== 'all' && alert.severity !== filters.severity) return false
      if (filters.city && filters.city !== 'all' && alert.cityId !== filters.city) return false
      if (filters.status && filters.status !== 'all' && alert.status !== filters.status) return false
      return true
    })
    return simulateNetwork(alerts)
  },

  async getKafkaMetrics() {
    return simulateNetwork(buildKafkaMetrics())
  },

  async getSparkMetrics() {
    return simulateNetwork(buildSparkMetrics())
  },

  async getBloomFilterMetrics() {
    return simulateNetwork(buildBloomFilterMetrics())
  },

  async getMlMetrics() {
    return simulateNetwork(buildMlMetrics())
  },
}
