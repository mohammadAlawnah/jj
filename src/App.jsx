import { lazy, Suspense } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { PreferencesProvider } from '@/context/PreferencesContext'
import { AppDataProvider } from '@/context/AppDataContext'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'

// Route-level code splitting keeps Leaflet and Recharts out of the initial
// payload; the layout chrome renders immediately while a page chunk loads.
const Overview = lazy(() => import('@/pages/Overview'))
const WeatherMapPage = lazy(() => import('@/pages/WeatherMapPage'))
const Forecast = lazy(() => import('@/pages/Forecast'))
const HistoricalData = lazy(() => import('@/pages/HistoricalData'))
const Alerts = lazy(() => import('@/pages/Alerts'))
const SystemMonitoring = lazy(() => import('@/pages/SystemMonitoring'))
const Settings = lazy(() => import('@/pages/Settings'))
const NotFound = lazy(() => import('@/pages/NotFound'))

function RouteFallback() {
  return (
    <div className="flex min-h-[52vh] flex-col items-center justify-center gap-3">
      <LoadingSpinner size={26} label="Loading page" />
      <p className="text-[11.5px] text-faint">Loading view…</p>
    </div>
  )
}

/**
 * Route map. The dashboard layout owns the sidebar/topbar chrome and renders
 * every page through <Outlet>; unknown paths keep the chrome and show a 404.
 */
export default function App() {
  return (
    <PreferencesProvider>
      <BrowserRouter>
        <AppDataProvider>
          <Suspense fallback={<RouteFallback />}>
            <Routes>
              <Route element={<DashboardLayout />}>
                <Route index element={<Overview />} />
                <Route path="map" element={<WeatherMapPage />} />
                <Route path="forecast" element={<Forecast />} />
                <Route path="historical" element={<HistoricalData />} />
                <Route path="alerts" element={<Alerts />} />
                <Route path="monitoring" element={<SystemMonitoring />} />
                <Route path="settings" element={<Settings />} />
                <Route path="*" element={<NotFound />} />
              </Route>
            </Routes>
          </Suspense>
        </AppDataProvider>
      </BrowserRouter>
    </PreferencesProvider>
  )
}
