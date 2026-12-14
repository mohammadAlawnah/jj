/**
 * Central runtime configuration.
 *
 * Every integration knob lives here so the rest of the application never reads
 * `import.meta.env` directly. When the FastAPI backend is ready, swapping
 * `VITE_USE_MOCK_DATA=false` and pointing `VITE_API_BASE_URL` at it is the only
 * change required.
 */

const env = import.meta.env

function readNumber(value, fallback) {
  const parsed = Number(value)
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback
}

function readBoolean(value, fallback) {
  if (value === undefined || value === null || value === '') return fallback
  return String(value).trim().toLowerCase() === 'true'
}

export const config = {
  appName: 'WeatherSense',
  appVersion: '1.0.0',
  tagline: 'Weather Intelligence',
  apiBaseUrl: (env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1').replace(/\/+$/, ''),
  timeoutMs: readNumber(env.VITE_API_TIMEOUT_MS, 15000),
  useMockData: readBoolean(env.VITE_USE_MOCK_DATA, true),
  refreshIntervalMs: readNumber(env.VITE_REFRESH_INTERVAL_MS, 60000),
  /**
   * CARTO basemap workspace key. Public by design: it is restricted to raster
   * tiles from the workspace and ships inside the bundle like any map token.
   * Empty string falls back to unauthenticated tiles, which CARTO rate-limits.
   */
  cartoApiKey: (env.VITE_CARTO_API_KEY || '').trim(),
  defaultCityId: 'new-york-ny',
  /** Monitored cities are a fixed product scope of 20 US cities. */
  monitoredCityCount: 20,
}

export const isMockMode = config.useMockData
export const dataSourceLabel = isMockMode ? 'Demo data' : 'Live API'
