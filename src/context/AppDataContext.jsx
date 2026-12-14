import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { getCities, getCurrentWeather } from '@/api/weatherApi'
import { getAlerts } from '@/api/alertsApi'
import { config } from '@/config/appConfig'
import { usePreferences } from './PreferencesContext'

/**
 * Application-wide weather snapshot: monitored cities, current readings and
 * alerts. Pages that need deeper data (forecast, history, monitoring) call
 * their own service; anything shared by the layout lives here so the topbar,
 * sidebar and overview render from one consistent fetch.
 */

const AppDataContext = createContext(null)

export function AppDataProvider({ children }) {
  const { refreshSeconds } = usePreferences()
  const [state, setState] = useState({
    cities: [],
    readings: [],
    alerts: [],
    loading: true,
    refreshing: false,
    error: null,
    lastUpdated: null,
  })
  const [reloadToken, setReloadToken] = useState(0)
  const requestIdRef = useRef(0)
  const mountedRef = useRef(true)

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
    }
  }, [])

  const load = useCallback(async ({ silent = false } = {}) => {
    const requestId = requestIdRef.current + 1
    requestIdRef.current = requestId

    setState((previous) => ({
      ...previous,
      loading: previous.lastUpdated === null,
      refreshing: previous.lastUpdated !== null || silent,
      error: null,
    }))

    try {
      const [cities, readings, alerts] = await Promise.all([
        getCities(),
        getCurrentWeather(),
        getAlerts({ status: 'all' }),
      ])
      if (!mountedRef.current || requestId !== requestIdRef.current) return
      setState({
        cities,
        readings,
        alerts,
        loading: false,
        refreshing: false,
        error: null,
        lastUpdated: new Date().toISOString(),
      })
    } catch (error) {
      if (!mountedRef.current || requestId !== requestIdRef.current) return
      setState((previous) => ({
        ...previous,
        loading: false,
        refreshing: false,
        error,
      }))
    }
  }, [])

  useEffect(() => {
    load()
  }, [load, reloadToken])

  // Auto-refresh is user-configurable in Settings; 0 disables the interval.
  useEffect(() => {
    if (!refreshSeconds || refreshSeconds <= 0) return undefined
    const timer = setInterval(() => load({ silent: true }), refreshSeconds * 1000)
    return () => clearInterval(timer)
  }, [refreshSeconds, load])

  const refresh = useCallback(() => {
    setReloadToken((value) => value + 1)
  }, [])

  const cityIndex = useMemo(() => {
    const map = new Map()
    state.cities.forEach((city) => map.set(city.id, city))
    state.readings.forEach((reading) => {
      if (!map.has(reading.cityId)) {
        map.set(reading.cityId, {
          id: reading.cityId,
          name: reading.city,
          state: reading.state,
          stateCode: reading.stateCode,
          lat: reading.lat,
          lng: reading.lng,
        })
      }
    })
    return map
  }, [state.cities, state.readings])

  const value = useMemo(
    () => ({
      ...state,
      refresh,
      cityIndex,
      source: config.useMockData ? 'mock' : 'live',
      activeAlerts: state.alerts.filter((alert) => alert.status === 'active'),
      resolvedAlerts: state.alerts.filter((alert) => alert.status === 'resolved'),
    }),
    [state, refresh, cityIndex],
  )

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>
}

export function useAppData() {
  const context = useContext(AppDataContext)
  if (!context) throw new Error('useAppData must be used inside <AppDataProvider>')
  return context
}
