import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { Topbar } from './Topbar'
import { DemoDataNotice } from '@/components/common/DemoDataNotice'
import { useAppData } from '@/context/AppDataContext'
import { config } from '@/config/appConfig'
import { useLocalStorageState } from '@/hooks/useLocalStorageState'
import { titleForPath } from './navigation'
import { cn } from '@/utils/cn'

/**
 * Application shell: fixed sidebar, sticky topbar, routed content area.
 * Sidebar collapse state and the mobile drawer live here because both the
 * sidebar and the main content column need to react to them.
 */
export function DashboardLayout() {
  const location = useLocation()
  const [collapsed, setCollapsed] = useLocalStorageState('weathersense.sidebarCollapsed', false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [trackedPath, setTrackedPath] = useState(location.pathname)
  const { error } = useAppData()

  // Adjust state during render instead of in an effect: navigation closes the
  // mobile drawer before the new page paints.
  if (trackedPath !== location.pathname) {
    setTrackedPath(location.pathname)
    setMobileOpen(false)
  }

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [location.pathname])

  useEffect(() => {
    document.title = `${titleForPath(location.pathname)} · ${config.appName}`
  }, [location.pathname])

  useEffect(() => {
    if (!mobileOpen) return undefined
    const onKey = (event) => {
      if (event.key === 'Escape') setMobileOpen(false)
    }
    document.addEventListener('keydown', onKey)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = previousOverflow
    }
  }, [mobileOpen])

  return (
    <div className="min-h-dvh bg-canvas">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-accent focus:px-3 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#04101d]"
      >
        Skip to content
      </a>

      <Sidebar
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((value) => !value)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div
        className={cn(
          'flex min-h-dvh flex-col transition-[padding] duration-200 ease-out',
          collapsed ? 'lg:pl-[78px]' : 'lg:pl-[264px]',
        )}
      >
        <Topbar onOpenMobile={() => setMobileOpen(true)} />

        <main id="main-content" className="mx-auto w-full max-w-[1560px] flex-1 px-4 pb-10 pt-5 sm:px-6 sm:pt-6 lg:px-8">
          {error ? (
            <div className="mb-4 rounded-lg border border-danger/25 bg-danger-soft px-4 py-2.5 text-[12.5px] text-danger">
              Live data could not be refreshed: {error.message}
            </div>
          ) : null}
          <div className="mb-4 sm:mb-5">
            <DemoDataNotice />
          </div>
          <div key={location.pathname} className="animate-fade-up">
            <Outlet />
          </div>
        </main>

        <footer className="border-t border-line px-4 py-4 sm:px-6 lg:px-8">
          <div className="mx-auto flex w-full max-w-[1560px] flex-col gap-1 text-[11px] text-faint sm:flex-row sm:items-center sm:justify-between">
            <p>
              {config.appName} v{config.appVersion} · Weather analytics &amp; temperature prediction
            </p>
            <p className="font-mono text-[10.5px]">
              {config.useMockData ? 'mock provider' : 'FastAPI'} · 20 US cities
            </p>
          </div>
        </footer>
      </div>
    </div>
  )
}
