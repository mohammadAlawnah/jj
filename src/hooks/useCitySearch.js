import { useCallback, useMemo, useState } from 'react'

/**
 * Search state for the 20-city list. Matches on city, state and state code,
 * with prefix matches ranked ahead of substring matches.
 */
export function useCitySearch(cities, { limit = 8 } = {}) {
  const [query, setQuery] = useState('')

  const results = useMemo(() => {
    const term = query.trim().toLowerCase()
    if (!term) return []
    return cities
      .map((city) => {
        const name = city.name.toLowerCase()
        const state = (city.state ?? '').toLowerCase()
        const code = (city.stateCode ?? '').toLowerCase()
        const haystack = `${name} ${code} ${state}`
        let score = 0
        if (name.startsWith(term)) score = 3
        else if (code.startsWith(term)) score = 2
        else if (haystack.includes(term)) score = 1
        return score > 0 ? { city, score } : null
      })
      .filter(Boolean)
      .sort((a, b) => b.score - a.score || a.city.name.localeCompare(b.city.name))
      .slice(0, limit)
      .map((entry) => entry.city)
  }, [cities, query, limit])

  const reset = useCallback(() => setQuery(''), [])

  return { query, setQuery, results, reset }
}
