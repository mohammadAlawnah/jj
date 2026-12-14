import { config } from '@/config/appConfig'
import { ApiError, request } from './axiosClient'
import { endpoints } from './endpoints'
import { mockProvider } from '@/mock/mockProvider'
import { normalizeForecast } from './adapters'

/**
 * Forecast service.
 * Contract: GET /forecast/{city} -> { city, generated_at, current,
 * predictions[{ horizon_hours, temperature, confidence }], actual_history, model }
 */

export async function getForecast(cityId, { signal } = {}) {
  if (!cityId) throw new ApiError('A city id is required.', { status: 400, code: 'bad_request' })

  if (config.useMockData) {
    const forecast = await mockProvider.getForecast(cityId)
    if (!forecast) throw new ApiError(`No forecast available for "${cityId}".`, { status: 404, code: 'not_found' })
    return normalizeForecast(forecast)
  }

  return normalizeForecast(await request({ url: endpoints.forecast.byCity(cityId), signal }))
}
