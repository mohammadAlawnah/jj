import { useCallback, useEffect, useState } from 'react'
import {
  getBloomFilterMetrics,
  getKafkaMetrics,
  getMlMetrics,
  getSparkMetrics,
} from '@/api/monitoringApi'
import { toApiError } from '@/api/axiosClient'
import { usePreferences } from '@/context/PreferencesContext'

const INITIAL_STATE = {
  kafka: null,
  spark: null,
  bloom: null,
  ml: null,
  errors: {},
  updatedAt: null,
}

/**
 * Loads the four monitoring endpoints in parallel. `Promise.allSettled` keeps a
 * single failed dependency from blanking the whole dashboard: each section
 * renders its own error state while the rest stays useful.
 */
export function useMonitoringData() {
  const { refreshSeconds } = usePreferences()
  const [state, setState] = useState(INITIAL_STATE)
  const [nonce, setNonce] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    let cancelled = false

    Promise.allSettled([
      getKafkaMetrics({ signal: controller.signal }),
      getSparkMetrics({ signal: controller.signal }),
      getBloomFilterMetrics({ signal: controller.signal }),
      getMlMetrics({ signal: controller.signal }),
    ]).then((results) => {
      if (cancelled) return
      const keys = ['kafka', 'spark', 'bloom', 'ml']
      const next = { ...INITIAL_STATE, errors: {}, updatedAt: new Date().toISOString() }
      results.forEach((result, index) => {
        if (result.status === 'fulfilled') {
          next[keys[index]] = result.value
        } else {
          next[keys[index]] = null
          next.errors[keys[index]] = toApiError(result.reason)
        }
      })
      setState(next)
    })

    return () => {
      cancelled = true
      controller.abort()
    }
  }, [nonce])

  useEffect(() => {
    if (!refreshSeconds || refreshSeconds <= 0) return undefined
    const timer = setInterval(() => setNonce((value) => value + 1), refreshSeconds * 1000)
    return () => clearInterval(timer)
  }, [refreshSeconds])

  const refresh = useCallback(() => setNonce((value) => value + 1), [])

  // Refreshes are silent: the last successful snapshot stays on screen and only
  // the very first load renders skeletons.
  return { ...state, loading: state.updatedAt === null, refresh }
}
