import { Compass, Droplets, Eye, Gauge, Thermometer, Wind } from 'lucide-react'
import { usePreferences } from '@/context/PreferencesContext'
import { formatDecimal, formatTemperature, temperatureUnitLabel } from '@/utils/format'
import { cn } from '@/utils/cn'

const ITEMS = [
  {
    key: 'feelsLike',
    label: 'Feels like',
    icon: Thermometer,
    render: (reading, unit) => formatTemperature(reading.feelsLike, unit, { withUnit: true }),
  },
  {
    key: 'humidity',
    label: 'Humidity',
    icon: Droplets,
    render: (reading) => (reading.humidity === null ? '—' : `${Math.round(reading.humidity)}%`),
  },
  {
    key: 'windSpeed',
    label: 'Wind',
    icon: Wind,
    render: (reading) =>
      reading.windSpeed === null
        ? '—'
        : `${formatDecimal(reading.windSpeed, 1)} mph${reading.windDirection && reading.windDirection !== '—' ? ` ${reading.windDirection}` : ''}`,
  },
  {
    key: 'pressure',
    label: 'Pressure',
    icon: Gauge,
    render: (reading) => (reading.pressure === null ? '—' : `${Math.round(reading.pressure)} hPa`),
  },
  {
    key: 'visibility',
    label: 'Visibility',
    icon: Eye,
    render: (reading) => (reading.visibility === null ? '—' : `${formatDecimal(reading.visibility, 1)} km`),
  },
  {
    key: 'unit',
    label: 'Unit',
    icon: Compass,
    render: (reading, unit) => temperatureUnitLabel(unit),
  },
]

/** Compact metric grid shared by the map detail panel and forecast page. */
export function WeatherDetails({ reading, columns = 2, className }) {
  const { unit } = usePreferences()
  if (!reading) return null

  return (
    <dl className={cn('grid gap-x-4 gap-y-3.5', columns === 3 ? 'grid-cols-2 sm:grid-cols-3' : 'grid-cols-2', className)}>
      {ITEMS.map((item) => {
        const Icon = item.icon
        return (
          <div key={item.key} className="flex items-start gap-2.5">
            <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-md bg-elevated text-faint">
              <Icon size={13} strokeWidth={1.9} />
            </span>
            <div className="min-w-0">
              <dt className="text-[11px] font-medium uppercase tracking-[0.06em] text-faint">{item.label}</dt>
              <dd className="mt-0.5 truncate text-[13px] font-medium text-ink">{item.render(reading, unit)}</dd>
            </div>
          </div>
        )
      })}
    </dl>
  )
}
