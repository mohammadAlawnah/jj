import { NavLink } from 'react-router-dom'
import { CloudSun, PanelLeftClose, PanelLeftOpen, X } from 'lucide-react'
import { NAV_SECTIONS } from './navigation'
import { config, dataSourceLabel, isMockMode } from '@/config/appConfig'
import { useAppData } from '@/context/AppDataContext'
import { cn } from '@/utils/cn'

function Brand({ collapsed }) {
  return (
    <div className={cn('flex items-center gap-2.5', collapsed && 'justify-center')}>
      <span className="relative flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-accent text-[#04101d] shadow-[0_8px_20px_-10px_rgba(56,189,248,0.9)]">
        <CloudSun size={20} strokeWidth={2.1} />
      </span>
      {!collapsed ? (
        <div className="min-w-0">
          <p className="truncate text-[15px] font-semibold tracking-[-0.02em] text-ink">WeatherSense</p>
          <p className="truncate text-[10.5px] font-medium uppercase tracking-[0.12em] text-faint">
            {config.tagline}
          </p>
        </div>
      ) : null}
    </div>
  )
}

function NavItem({ item, collapsed, alertCount, onNavigate }) {
  const Icon = item.icon
  const showAlertBadge = item.badge === 'alerts' && alertCount > 0

  return (
    <NavLink
      to={item.to}
      end={item.end}
      onClick={onNavigate}
      title={collapsed ? item.label : undefined}
      className={({ isActive }) =>
        cn(
          'group relative flex items-center gap-3 rounded-[9px] px-2.5 py-2 text-[13px] font-medium transition-colors',
          collapsed && 'justify-center px-0',
          isActive
            ? 'bg-accent-soft text-ink'
            : 'text-muted hover:bg-elevated hover:text-ink',
        )
      }
    >
      {({ isActive }) => (
        <>
          <span
            className={cn(
              'absolute left-0 top-1/2 h-5 w-[2.5px] -translate-y-1/2 rounded-r-full bg-accent transition-opacity',
              isActive ? 'opacity-100' : 'opacity-0',
            )}
            aria-hidden="true"
          />
          <Icon
            size={17}
            strokeWidth={1.9}
            className={cn('shrink-0 transition-colors', isActive ? 'text-accent' : 'text-faint group-hover:text-muted')}
          />
          {!collapsed ? <span className="flex-1 truncate">{item.label}</span> : null}
          {showAlertBadge ? (
            collapsed ? (
              <span className="absolute right-1.5 top-1.5 size-1.5 rounded-full bg-danger" aria-hidden="true" />
            ) : (
              <span className="inline-flex h-[19px] min-w-[19px] items-center justify-center rounded-full bg-danger px-1 text-[10px] font-semibold text-white">
                {alertCount > 9 ? '9+' : alertCount}
              </span>
            )
          ) : null}
        </>
      )}
    </NavLink>
  )
}

export function Sidebar({ collapsed, onToggleCollapse, mobileOpen, onCloseMobile }) {
  const { activeAlerts } = useAppData()
  // The drawer is always full width, even if the desktop rail was collapsed.
  const isCollapsed = collapsed && !mobileOpen

  return (
    <>
      <div
        className={cn(
          'fixed inset-0 z-[60] bg-[#050a14]/60 backdrop-blur-[2px] transition-opacity duration-200 lg:hidden',
          mobileOpen ? 'opacity-100' : 'pointer-events-none opacity-0',
        )}
        onClick={onCloseMobile}
        aria-hidden="true"
      />

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-[70] flex w-[264px] flex-col border-r border-line bg-panel transition-[width,transform] duration-200 ease-out',
          collapsed ? 'lg:w-[78px]' : 'lg:w-[264px]',
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
        )}
        aria-label="Primary navigation"
      >
        <div
          className={cn(
            'flex h-[64px] shrink-0 items-center justify-between border-b border-line px-5',
            isCollapsed && 'lg:justify-center lg:px-0',
          )}
        >
          <Brand collapsed={isCollapsed} />
          <button
            type="button"
            className="btn btn-ghost btn-icon size-8 lg:hidden"
            onClick={onCloseMobile}
            aria-label="Close navigation"
          >
            <X size={16} />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4">
          {NAV_SECTIONS.map((section) => (
            <div key={section.label} className="mb-5 last:mb-0">
              {!isCollapsed ? (
                <p className="label-caps mb-2 px-2.5">{section.label}</p>
              ) : (
                <div className="mx-auto mb-2 h-px w-6 bg-line" aria-hidden="true" />
              )}
              <div className="space-y-0.5">
                {section.items.map((item) => (
                  <NavItem
                    key={item.to}
                    item={item}
                    collapsed={isCollapsed}
                    alertCount={activeAlerts.length}
                    onNavigate={onCloseMobile}
                  />
                ))}
              </div>
            </div>
          ))}
        </nav>

        <div className="px-3 pb-3">
          {!isCollapsed ? (
            <div className="rounded-xl border border-line bg-card p-3">
              <div className="flex items-center justify-between">
                <span className="label-caps">Data source</span>
                <span
                  className={cn(
                    'flex items-center gap-1.5 rounded-md px-1.5 py-0.5 text-[10px] font-semibold',
                    isMockMode ? 'bg-warning-soft text-warning' : 'bg-success-soft text-success',
                  )}
                >
                  <span className={cn('size-1.5 rounded-full', isMockMode ? 'bg-warning' : 'bg-success')} />
                  {dataSourceLabel}
                </span>
              </div>
              <p className="mt-2 text-[11.5px] leading-relaxed text-faint">
                {isMockMode ? 'Generated by the local mock provider' : 'Reading from the FastAPI backend'}
              </p>
            </div>
          ) : (
            <div className="flex justify-center" title={`Data source: ${dataSourceLabel}`}>
              <span className={cn('size-2 rounded-full', isMockMode ? 'bg-warning' : 'bg-success')} />
            </div>
          )}

          <div className={cn('mt-2 flex items-center', isCollapsed ? 'justify-center' : 'justify-between px-1')}>
            {!isCollapsed ? (
              <span className="font-mono text-[10.5px] text-faint">v{config.appVersion}</span>
            ) : null}
            <button
              type="button"
              onClick={onToggleCollapse}
              className="hidden size-8 items-center justify-center rounded-lg text-faint transition-colors hover:bg-elevated hover:text-ink lg:flex"
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {collapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
            </button>
          </div>
        </div>
      </aside>
    </>
  )
}
