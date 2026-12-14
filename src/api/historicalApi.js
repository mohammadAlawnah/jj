import { config } from '@/config/appConfig'
import { ApiError, request } from './axiosClient'
import { endpoints } from './endpoints'
import { mockProvider } from '@/mock/mockProvider'
import { normalizeHistorical } from './adapters'

export const HISTORY_RANGES = [
  { value: '24h', label: 'Last 24 hours' },
  { value: '7d', label: 'Last 7 days' },
  { value: '30d', label: 'Last 30 days' },
  { value: '90d', label: 'Last 90 days' },
]

export function isValidRange(range) {
  return HISTORY_RANGES.some((option) => option.value === range)
}

/**
 * Historical service.
 * Contract: GET /historical/{city}?range=24h|7d|30d|90d
 * -> { city, range, points[{ timestamp, temperature, humidity, wind_speed,
 *      condition, precipitation }], summary }
 */

export async function getHistorical(cityId, range = '24h', { signal } = {}) {
  if (!cityId) throw new ApiError('A city id is required.', { status: 400, code: 'bad_request' })
  const safeRange = isValidRange(range) ? range : '24h'

  if (config.useMockData) {
    const historical = await mockProvider.getHistorical(cityId, safeRange)
    if (!historical) {
      throw new ApiError(`No historical data available for "${cityId}".`, { status: 404, code: 'not_found' })
    }
    return normalizeHistorical(historical, safeRange)
  }

  return normalizeHistorical(
    await request({ url: endpoints.historical.byCity(cityId), params: { range: safeRange }, signal }),
    safeRange,
  )
}
