import { Link } from 'react-router-dom'
import { ArrowUpRight, Clock, MapPin } from 'lucide-react'
import { usePreferences } from '@/context/PreferencesContext'
import { useNow } from '@/hooks/useNow'
import { formatRelativeTime, formatTemperature, temperatureUnitLetter } from '@/utils/format'
import { temperatureColor } from '@/utils/temperature'
import { WeatherDetails } from './WeatherDetails'
import { WeatherIcon } from './WeatherIcon'
import { ConditionBadge } from './ConditionBadge'
import { cn } from '@/utils/cn'

/**
 * Detailed panel for one selected city. Used beside the Overview map and in the
 * dedicated map page's side panel.
 */
export function CityWeatherCard({ reading, className, showLink = true }) {
  const { unit } = usePreferences()
  const now = useNow(30000)

  if (!reading) return null
  const color = temperatureColor(reading.temperature)

  return (
    <section className={cn('card overflow-hidden', className)} aria-label={`Weather details for ${reading.city}`}>
      <div className="flex items-start justify-between gap-3 border-b border-line px-5 py-4">
        <div className="min-w-0">
          <p className="label-caps">Selected city</p>
          <h2 className="mt-1 flex items-center gap-1.5 truncate text-[16px] font-semibold text-ink">
            <MapPin size={14} className="shrink-0 text-faint" />
            {reading.city}
            <span className="text-[12px] font-medium text-faint">{reading.stateCode}</span>
          </h2>
        </div>
        {showLink ? (
          <Link
            to={`/forecast?city=${encodeURIComponent(reading.cityId)}`}
            className="btn btn-ghost size-7 shrink-0 p-0"
            aria-label={`Open full forecast for ${reading.city}`}
          >
            <ArrowUpRight size={15} />
          </Link>
        ) : null}
      </div>

      <div className="px-5 py-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="flex items-start gap-1">
              <span className="metric-value text-[42px]" style={{ color }}>
                {formatTemperature(reading.temperature, unit)}
              </span>
              <span className="mt-2 text-[13px] font-medium text-faint">{temperatureUnitLetter(unit)}</span>
            </div>
            <ConditionBadge condition={reading.condition} className="mt-1.5" />
          </div>
          <span
            className="flex size-14 items-center justify-center rounded-xl border"
            style={{ color, backgroundColor: `${color}14`, borderColor: `${color}2e` }}
          >
            <WeatherIcon condition={reading.condition} size={26} strokeWidth={1.6} />
          </span>
        </div>

        <div className="mt-4 border-t border-line pt-4">
          <WeatherDetails reading={reading} columns={2} />
        </div>

        <p className="mt-4 flex items-center gap-1.5 border-t border-line pt-3 text-[11px] text-faint">
          <Clock size={11} />
          Observed {formatRelativeTime(reading.updatedAt, now)}
        </p>
      </div>
    </section>
  )
}
