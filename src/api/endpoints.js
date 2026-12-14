/**
 * Centralized endpoint registry.
 *
 * These are the provisional FastAPI paths the frontend expects. Every path is
 * declared exactly once here — components never build URLs. When the backend
 * lands, adjust this file and nothing else.
 */

const city = (value) => encodeURIComponent(value)

export const endpoints = {
  weather: {
    current: '/weather/current',
    cities: '/weather/cities',
    byCity: (cityId) => `/weather/${city(cityId)}`,
  },
  forecast: {
    byCity: (cityId) => `/forecast/${city(cityId)}`,
  },
  historical: {
    byCity: (cityId) => `/historical/${city(cityId)}`,
  },
  alerts: {
    list: '/alerts',
  },
  monitoring: {
    kafka: '/monitoring/kafka',
    spark: '/monitoring/spark',
    bloomFilter: '/monitoring/bloom-filter',
    ml: '/monitoring/ml',
  },
}
