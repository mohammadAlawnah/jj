import { config } from '@/config/appConfig'
import { ApiError } from './axiosClient'
import { request } from './axiosClient'
import { endpoints } from './endpoints'
import { mockProvider } from '@/mock/mockProvider'
import { normalizeCities, normalizeCity, normalizeReading, normalizeReadings } from './adapters'

/**
 * Weather service.
 * Contract:
 *   GET /weather/cities   -> City[]
 *   GET /weather/current  -> Reading[]
 *   GET /weather/{city}   -> Reading
 */

export async function getCities({ signal } = {}) {
  if (config.useMockData) return normalizeCities(await mockProvider.getCities())
  return normalizeCities(await request({ url: endpoints.weather.cities, signal }))
}

export async function getCurrentWeather({ signal } = {}) {
  if (config.useMockData) return normalizeReadings(await mockProvider.getCurrentWeather())
  return normalizeReadings(await request({ url: endpoints.weather.current, signal }))
}

export async function getCityWeather(cityId, { signal } = {}) {
  if (!cityId) throw new ApiError('A city id is required.', { status: 400, code: 'bad_request' })
  if (config.useMockData) {
    const reading = await mockProvider.getCityWeather(cityId)
    if (!reading) throw new ApiError(`No weather data returned for "${cityId}".`, { status: 404, code: 'not_found' })
    return normalizeReading(reading)
  }
  return normalizeReading(await request({ url: endpoints.weather.byCity(cityId), signal }))
}

export async function getCityById(cityId, { signal } = {}) {
  const cities = await getCities({ signal })
  return cities.find((city) => city.id === cityId) ?? normalizeCity({ id: cityId, name: cityId })
}
