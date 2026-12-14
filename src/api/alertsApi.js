import { config } from '@/config/appConfig'
import { request } from './axiosClient'
import { endpoints } from './endpoints'
import { mockProvider } from '@/mock/mockProvider'
import { normalizeAlerts } from './adapters'

/**
 * Alerts service.
 * Contract: GET /alerts?severity=&status=&city= -> Alert[]
 *
 * Filtering is sent to the backend when live, and applied locally by the mock
 * provider so the UI filter behaviour is identical in both modes.
 */

export async function getAlerts(filters = {}, { signal } = {}) {
  const params = {}
  if (filters.severity && filters.severity !== 'all') params.severity = filters.severity
  if (filters.status && filters.status !== 'all') params.status = filters.status
  if (filters.city && filters.city !== 'all') params.city = filters.city

  if (config.useMockData) return normalizeAlerts(await mockProvider.getAlerts(params))
  return normalizeAlerts(await request({ url: endpoints.alerts.list, params, signal }))
}
