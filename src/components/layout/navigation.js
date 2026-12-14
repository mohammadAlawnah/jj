import {
  Activity,
  Bell,
  History,
  LayoutDashboard,
  Map,
  Settings,
  SlidersHorizontal,
  TrendingUp,
} from 'lucide-react'

/** Single source of truth for sidebar navigation, route titles and breadcrumbs. */
export const NAV_SECTIONS = [
  {
    label: 'Workspace',
    items: [
      { to: '/', label: 'Overview', icon: LayoutDashboard, end: true, title: 'Overview' },
      { to: '/map', label: 'Weather Map', icon: Map, title: 'Weather Map' },
      { to: '/forecast', label: 'Forecast', icon: TrendingUp, title: 'Forecast' },
      { to: '/historical', label: 'Historical Data', icon: History, title: 'Historical Data' },
      { to: '/alerts', label: 'Weather Alerts', icon: Bell, title: 'Weather Alerts', badge: 'alerts' },
    ],
  },
  {
    label: 'Operations',
    items: [
      { to: '/monitoring', label: 'System Monitoring', icon: Activity, title: 'System Monitoring' },
      { to: '/settings', label: 'Settings', icon: Settings, title: 'Settings' },
    ],
  },
]

export const ALL_NAV_ITEMS = NAV_SECTIONS.flatMap((section) => section.items)

/** `/forecast` -> "Forecast"; unknown routes fall back to the 404 title. */
export function titleForPath(pathname) {
  const exact = ALL_NAV_ITEMS.find((item) => (item.end ? pathname === item.to : pathname === item.to))
  if (exact) return exact.title
  const nested = ALL_NAV_ITEMS.find((item) => item.to !== '/' && pathname.startsWith(item.to))
  return nested?.title ?? 'Page not found'
}

/** Command-palette-ish shortcut hints (display only, handled by the browser). */
export const NAV_FOOTER_LINKS = [
  { label: 'Interface controls', icon: SlidersHorizontal, to: '/settings' },
]
