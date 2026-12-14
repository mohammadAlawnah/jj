import { useCallback, useEffect, useRef, useState } from 'react'
import { toApiError } from '@/api/axiosClient'

function serializeDeps(deps) {
  return deps
    .map((dependency) => {
      if (dependency === null || dependency === undefined) return String(dependency)
      if (typeof dependency === 'object') return JSON.stringify(dependency)
      return String(dependency)
    })
    .join('|')
}

/**
 * Data-fetching primitive used by every page.
 *
 * - tracks loading / error / success
 * - ignores responses from stale renders and unmounted components
 * - exposes `refetch` for retry buttons
 * - accepts an AbortSignal so Axios can cancel in-flight requests
 *
 * `loading` is derived from a request key rather than written into state from
 * an effect, so re-renders never cascade and the previous dataset stays on
 * screen while a refresh is in flight.
 */
export function useAsync(asyncFn, deps = []) {
  const [nonce, setNonce] = useState(0)
  const [result, setResult] = useState({ depsKey: null, requestKey: null, data: null, error: null })
  const asyncFnRef = useRef(asyncFn)
  const depsKey = serializeDeps(deps)
  const requestKey = `${depsKey}#${nonce}`

  useEffect(() => {
    asyncFnRef.current = asyncFn
  }, [asyncFn])

  useEffect(() => {
    const controller = new AbortController()
    let active = true

    Promise.resolve()
      .then(() => asyncFnRef.current({ signal: controller.signal }))
      .then((data) => {
        if (!active) return
        setResult({ depsKey, requestKey, data, error: null })
      })
      .catch((error) => {
        if (!active) return
        const apiError = toApiError(error)
        if (apiError.code === 'cancelled') return
        setResult({ depsKey, requestKey, data: null, error: apiError })
      })

    return () => {
      active = false
      controller.abort()
    }
  }, [depsKey, requestKey])

  const refetch = useCallback(() => setNonce((value) => value + 1), [])

  const loading = result.requestKey !== requestKey
  // Switching city/range must not show the previous dataset under the new
  // label; a manual refetch keeps the last successful data visible.
  const sameSubject = result.depsKey === depsKey

  return {
    data: sameSubject ? result.data : null,
    loading,
    error: loading || !sameSubject ? null : result.error,
    refetch,
  }
}
