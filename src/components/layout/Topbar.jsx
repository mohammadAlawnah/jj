import { useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  Bell,
  ChevronDown,
  Menu,
  Moon,
  RefreshCw,
  Search,
  Settings,
  Sun,
  X,
} from 'lucide-react'
import { useAppData } from '@/context/AppDataContext'
import { usePreferences } from '@/context/PreferencesContext'
import { useDismiss } from '@/hooks/useDismiss'
import { useNow } from '@/hooks/useNow'
import { formatRelativeTime } from '@/utils/format'
import { severityMeta, sortAlerts } from '@/utils/alerts'
import { dataSourceLabel } from '@/config/appConfig'
import { titleForPath } from './navigation'
import { CitySearch } from '@/components/weather/CitySearch'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { cn } from '@/utils/cn'

function UpdatedIndicator({ className }) {
  const { lastUpdated, refreshing, refresh, error } = useAppData()
  const now = useNow(15000)

  return (
    <div className={cn('flex items-center gap-2', className)}>
      <span className="flex items-center gap-1.5 text-[11.5px] text-faint">
        <span
          className={cn(
            'size-[6px] rounded-full',
            error ? 'bg-danger' : refreshing ? 'bg-warning' : 'bg-success',
          )}
          aria-hidden="true"
        />
        <span className="hidden xl:inline">
          {error ? 'Update failed' : lastUpdated ? `Updated ${formatRelativeTime(lastUpdated, now)}` : 'Syncing…'}
        </span>
        <span className="hidden sm:inline lg:hidden">{refreshing ? 'Syncing' : 'Live'}</span>
      </span>
      <button
        type="button"
        onClick={refresh}
        disabled={refreshing}
        className="flex size-7 items-center justify-center rounded-md text-faint transition-colors hover:bg-elevated hover:text-ink disabled:opacity-60"
        aria-label="Refresh all weather data"
        title="Refresh data"
      >
        {refreshing ? <LoadingSpinner size={13} label="Refreshing" /> : <RefreshCw size={13} />}
      </button>
    </div>
  )
}

function NotificationMenu() {
  const { activeAlerts, alerts } = useAppData()
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const navigate = useNavigate()
  const now = useNow(30000)

  useDismiss(ref, () => setOpen(false), open)
  const recent = sortAlerts(activeAlerts).slice(0, 4)

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="relative flex size-9 items-center justify-center rounded-lg text-muted transition-colors hover:bg-elevated hover:text-ink"
        aria-label={`Notifications: ${activeAlerts.length} active alerts`}
        aria-expanded={open}
        aria-haspopup="true"
      >
        <Bell size={17} strokeWidth={1.9} />
        {activeAlerts.length > 0 ? (
          <span className="absolute right-[7px] top-[7px] flex size-[15px] items-center justify-center rounded-full border-2 border-canvas bg-danger text-[8px] font-bold text-white">
            {activeAlerts.length > 9 ? '9' : activeAlerts.length}
          </span>
        ) : null}
      </button>

      {open ? (
        <div className="absolute right-0 top-[calc(100%+8px)] z-50 w-[330px] overflow-hidden rounded-xl border border-line bg-panel shadow-[var(--shadow-pop)]">
          <div className="flex items-center justify-between px-4 py-3">
            <div>
              <p className="text-[13px] font-semibold text-ink">Notifications</p>
              <p className="text-[11px] text-faint">
                {activeAlerts.length} active · {alerts.length} total alerts
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="btn btn-ghost size-7 p-0"
              aria-label="Close notifications"
            >
              <X size={14} />
            </button>
          </div>
          <div className="divider" />
          {recent.length === 0 ? (
            <p className="px-4 py-8 text-center text-[13px] text-muted">No active weather alerts.</p>
          ) : (
            <ul className="divide-y divide-line">
              {recent.map((alert) => {
                const severity = severityMeta(alert.severity)
                return (
                  <li key={alert.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setOpen(false)
                        navigate(`/alerts?severity=${alert.severity}`)
                      }}
                      className="flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-elevated"
                    >
                      <span className={cn('mt-1.5 size-2 shrink-0 rounded-full', severity.dot)} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[12.5px] font-medium text-ink">{alert.title}</span>
                        <span className="mt-0.5 block truncate text-[11.5px] text-muted">
                          {alert.city}, {alert.stateCode} · {formatRelativeTime(alert.issuedAt, now)}
                        </span>
                      </span>
                      <span className="mt-0.5 shrink-0 rounded border border-line px-1.5 py-0.5 text-[9.5px] font-semibold uppercase tracking-wide text-faint">
                        {severity.label}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
          <Link
            to="/alerts"
            onClick={() => setOpen(false)}
            className="block border-t border-line px-4 py-2.5 text-center text-[12px] font-medium text-accent transition-colors hover:bg-elevated"
          >
            View all alerts
          </Link>
        </div>
      ) : null}
    </div>
  )
}

function ProfileMenu() {
  const { theme, toggleTheme } = usePreferences()
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useDismiss(ref, () => setOpen(false), open)

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="flex items-center gap-2 rounded-lg px-1 py-1 transition-colors hover:bg-elevated"
        aria-label="Open profile menu"
        aria-expanded={open}
        aria-haspopup="true"
      >
        <span className="flex size-8 items-center justify-center rounded-full border border-accent/30 bg-accent-soft text-[11.5px] font-semibold text-accent">
          WS
        </span>
        <span className="hidden min-w-0 text-left lg:block">
          <span className="block truncate text-[12.5px] font-medium leading-tight text-ink">Operations</span>
          <span className="block truncate text-[10.5px] leading-tight text-faint">Analytics team</span>
        </span>
        <ChevronDown size={13} className={cn('hidden text-faint transition-transform lg:block', open && 'rotate-180')} />
      </button>

      {open ? (
        <div className="absolute right-0 top-[calc(100%+8px)] z-50 w-[248px] overflow-hidden rounded-xl border border-line bg-panel shadow-[var(--shadow-pop)]">
          <div className="px-4 py-3">
            <p className="text-[13px] font-medium text-ink">Operations workspace</p>
            <p className="mt-0.5 text-[11.5px] text-faint">WeatherSense · {dataSourceLabel}</p>
          </div>
          <div className="divider" />
          <div className="p-1.5">
            <Link
              to="/settings"
              onClick={() => setOpen(false)}
              className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-[12.5px] text-muted transition-colors hover:bg-elevated hover:text-ink"
            >
              <Settings size={15} />
              Workspace settings
            </Link>
            <button
              type="button"
              onClick={toggleTheme}
              className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-[12.5px] text-muted transition-colors hover:bg-elevated hover:text-ink"
            >
              {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
              Switch to {theme === 'dark' ? 'light' : 'dark'} theme
            </button>
          </div>
          <div className="border-t border-line px-4 py-2.5">
            <p className="font-mono text-[10.5px] text-faint">v1.0.0 · frontend build</p>
          </div>
        </div>
      ) : null}
    </div>
  )
}

export function Topbar({ onOpenMobile }) {
  const location = useLocation()
  const { theme, toggleTheme } = usePreferences()
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false)
  const [trackedPath, setTrackedPath] = useState(location.pathname)
  const title = titleForPath(location.pathname)

  if (trackedPath !== location.pathname) {
    setTrackedPath(location.pathname)
    setMobileSearchOpen(false)
  }

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-canvas/85 backdrop-blur-md">
      <div className="flex h-[64px] items-center gap-2 px-4 sm:gap-3 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onOpenMobile}
          className="btn btn-ghost btn-icon size-9 lg:hidden"
          aria-label="Open navigation"
        >
          <Menu size={18} />
        </button>

        <div className="min-w-0 flex-1 md:max-w-[180px] lg:max-w-[220px]">
          <p className="label-caps hidden sm:block">Workspace</p>
          <h2 className="truncate text-[15px] font-semibold tracking-[-0.015em] text-ink">{title}</h2>
        </div>

        <div className="hidden flex-1 md:block">
          <CitySearch className="mx-auto max-w-[380px]" />
        </div>

        <div className="ml-auto flex items-center gap-1 sm:gap-1.5">
          <UpdatedIndicator className="mr-1 hidden sm:flex" />

          <span className="hidden items-center gap-1.5 rounded-md border border-warning/25 bg-warning-soft px-1.5 py-0.5 text-[10px] font-semibold text-warning xl:flex">
            <span className="size-1.5 rounded-full bg-warning" />
            {dataSourceLabel}
          </span>

          <button
            type="button"
            onClick={() => setMobileSearchOpen((value) => !value)}
            className="flex size-9 items-center justify-center rounded-lg text-muted transition-colors hover:bg-elevated hover:text-ink md:hidden"
            aria-label="Toggle city search"
            aria-expanded={mobileSearchOpen}
          >
            {mobileSearchOpen ? <X size={17} /> : <Search size={17} />}
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            className="hidden size-9 items-center justify-center rounded-lg text-muted transition-colors hover:bg-elevated hover:text-ink sm:flex"
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
          >
            {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
          </button>

          <NotificationMenu />

          <div className="mx-1 hidden h-5 w-px bg-line sm:block" />
          <ProfileMenu />
        </div>
      </div>

      {mobileSearchOpen ? (
        <div className="border-t border-line px-4 py-3 md:hidden">
          <CitySearch autoFocus inputId="mobile-city-search" onSelect={() => setMobileSearchOpen(false)} />
        </div>
      ) : null}
    </header>
  )
}
