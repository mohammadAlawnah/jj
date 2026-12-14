import { createContext, useCallback, useContext, useEffect, useMemo } from 'react'
import { config } from '@/config/appConfig'
import { useLocalStorageState } from '@/hooks/useLocalStorageState'

/**
 * User preferences: theme, temperature unit, auto-refresh cadence and default
 * city. Persisted to localStorage and applied to <html> so every token-based
 * style and the browser color-scheme follow along.
 */

const STORAGE_KEY = 'weathersense.preferences'

const DEFAULT_PREFERENCES = {
  theme: 'dark',
  unit: 'celsius',
  refreshSeconds: Math.max(0, Math.round(config.refreshIntervalMs / 1000)),
  defaultCityId: config.defaultCityId,
}

const PreferencesContext = createContext(null)

function sanitize(stored) {
  if (!stored || typeof stored !== 'object') return DEFAULT_PREFERENCES
  return {
    theme: stored.theme === 'light' ? 'light' : 'dark',
    unit: stored.unit === 'fahrenheit' ? 'fahrenheit' : 'celsius',
    refreshSeconds:
      Number.isFinite(Number(stored.refreshSeconds)) && Number(stored.refreshSeconds) >= 0
        ? Number(stored.refreshSeconds)
        : DEFAULT_PREFERENCES.refreshSeconds,
    defaultCityId:
      typeof stored.defaultCityId === 'string' && stored.defaultCityId
        ? stored.defaultCityId
        : DEFAULT_PREFERENCES.defaultCityId,
  }
}

export function PreferencesProvider({ children }) {
  const [rawPreferences, setRawPreferences, resetStorage] = useLocalStorageState(STORAGE_KEY, DEFAULT_PREFERENCES)
  const preferences = useMemo(() => sanitize(rawPreferences), [rawPreferences])

  useEffect(() => {
    document.documentElement.dataset.theme = preferences.theme
  }, [preferences.theme])

  const setPreference = useCallback(
    (key, value) => {
      setRawPreferences((previous) => ({ ...sanitize(previous), [key]: value }))
    },
    [setRawPreferences],
  )

  const toggleTheme = useCallback(() => {
    setRawPreferences((previous) => ({
      ...sanitize(previous),
      theme: sanitize(previous).theme === 'dark' ? 'light' : 'dark',
    }))
  }, [setRawPreferences])

  const resetPreferences = useCallback(() => {
    resetStorage()
    document.documentElement.dataset.theme = DEFAULT_PREFERENCES.theme
  }, [resetStorage])

  const value = useMemo(
    () => ({
      ...preferences,
      setPreference,
      toggleTheme,
      resetPreferences,
      defaultPreferences: DEFAULT_PREFERENCES,
    }),
    [preferences, setPreference, toggleTheme, resetPreferences],
  )

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>
}

export function usePreferences() {
  const context = useContext(PreferencesContext)
  if (!context) throw new Error('usePreferences must be used inside <PreferencesProvider>')
  return context
}
