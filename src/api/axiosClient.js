import axios from 'axios'
import { config } from '@/config/appConfig'

/**
 * Single Axios instance for the whole application.
 *
 * Responsibilities:
 *  - base URL + timeout from environment configuration
 *  - normalizing every failure into an `ApiError` with a human-readable message
 *    so components never inspect Axios internals
 *  - one place to add auth headers, tracing ids or interceptors later
 */

export class ApiError extends Error {
  constructor(message, { status = null, code = 'api_error', details = null, isNetworkError = false } = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.details = details
    this.isNetworkError = isNetworkError
  }
}

export const http = axios.create({
  baseURL: config.apiBaseUrl,
  timeout: config.timeoutMs,
  headers: { Accept: 'application/json' },
})

function messageFromPayload(data) {
  if (!data) return null
  if (typeof data === 'string') return data
  if (typeof data.detail === 'string') return data.detail
  if (Array.isArray(data.detail)) {
    return data.detail
      .map((item) => (typeof item === 'string' ? item : item?.msg ?? 'Invalid request'))
      .join(' · ')
  }
  if (typeof data.message === 'string') return data.message
  if (typeof data.error === 'string') return data.error
  return null
}

function normalizeError(error) {
  if (error instanceof ApiError) return error

  if (axios.isCancel(error)) {
    return new ApiError('Request cancelled', { code: 'cancelled' })
  }

  if (error.code === 'ECONNABORTED') {
    return new ApiError('The backend took too long to respond. Verify the FastAPI service is running.', {
      code: 'timeout',
      isNetworkError: true,
    })
  }

  if (error.request && !error.response) {
    return new ApiError(
      'Cannot reach the WeatherSense API. Check VITE_API_BASE_URL and that the backend is running.',
      { code: 'network_error', isNetworkError: true },
    )
  }

  const status = error.response?.status ?? null
  const payload = error.response?.data
  const fallback =
    status === 404
      ? 'The requested resource was not found on the backend.'
      : status === 401 || status === 403
        ? 'The backend rejected the request (unauthorized).'
        : status >= 500
          ? 'The backend reported an internal error.'
          : 'The request could not be completed.'

  return new ApiError(messageFromPayload(payload) ?? fallback, {
    status,
    code: payload?.code ?? (status ? `http_${status}` : 'unknown_error'),
    details: payload ?? null,
  })
}

http.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(normalizeError(error)),
)

/** Thin wrapper returning the response body only. */
export async function request({ url, method = 'get', params, data, signal, headers }) {
  try {
    const response = await http.request({ url, method, params, data, signal, headers })
    return response.data
  } catch (error) {
    throw normalizeError(error)
  }
}

export function toApiError(error) {
  return normalizeError(error)
}
