import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Filter, RotateCcw, SlidersHorizontal } from 'lucide-react'
import { useAppData } from '@/context/AppDataContext'
import { usePreferences } from '@/context/PreferencesContext'
import { PageHeader } from '@/components/common/PageHeader'
import { WeatherMap } from '@/components/dashboard/WeatherMap'
import { CityWeatherCard } from '@/components/weather/CityWeatherCard'
import { CitySearch } from '@/components/weather/CitySearch'
import { ErrorState } from '@/components/common/ErrorState'
import { EmptyState } from '@/components/common/EmptyState'
import { Skeleton } from '@/components/common/Skeleton'
import { Pill } from '@/components/common/Pill'
import { CONDITION_KEYS, conditionLabel, normalizeConditionKey } from '@/utils/temperature'
import { formatTemperature, temperatureUnitLabel } from '@/utils/format'
import { cn } from '@/utils/cn'

export default function WeatherMapPage() {
  const { readings, cities, loading, error, refresh } = useAppData()
  const { unit } = usePreferences()

  const [requestedCityId, setRequestedCityId] = useState('')
  const [condition, setCondition] = useState('all')
  const [range, setRange] = useState(null)

  const bounds = useMemo(() => {
    if (!readings.length) return { min: -10, max: 40 }
    const temperatures = readings.map((reading) => reading.temperature)
    return {
      min: Math.floor(Math.min(...temperatures) - 1),
      max: Math.ceil(Math.max(...temperatures) + 1),
    }
  }, [readings])

  const effectiveRange = range ?? bounds

  const availableConditions = useMemo(() => {
    const present = new Set(readings.map((reading) => normalizeConditionKey(reading.condition)))
    return CONDITION_KEYS.filter((key) => present.has(key))
  }, [readings])

  const filtered = useMemo(
    () =>
      readings.filter((reading) => {
        if (reading.temperature < effectiveRange.min || reading.temperature > effectiveRange.max) return false
        if (condition !== 'all' && normalizeConditionKey(reading.condition) !== condition) return false
        return true
      }),
    [readings, effectiveRange.min, effectiveRange.max, condition],
  )

  // The side panel always follows the visible set: if filters hide the
  // requested city, the first matching marker becomes the selection. Derived
  // during render so the map and panel can never disagree for a frame.
  const selectedCityId = filtered.some((reading) => reading.cityId === requestedCityId)
    ? requestedCityId
    : (filtered[0]?.cityId ?? '')
  const selectedReading = readings.find((reading) => reading.cityId === selectedCityId) ?? null
  const filtersActive = condition !== 'all' || range !== null

  const resetFilters = () => {
    setCondition('all')
    setRange(null)
  }

  const isLoading = loading && readings.length === 0

  return (
    <div className="space-y-4 sm:space-y-5">
      <PageHeader
        title="Weather Map"
        description="Every monitored city on one map. Filter by temperature or condition, then inspect the local reading."
        meta={<Pill tone="neutral">{filtered.length} of {readings.length || 20} cities shown</Pill>}
        actions={
          <Link to="/monitoring" className="btn h-9 text-[12.5px]">
            Pipeline status
            <ArrowUpRight size={13} />
          </Link>
        }
      />

      {error && readings.length === 0 ? (
        <ErrorState error={error} onRetry={refresh} />
      ) : (
        <>
          <div className="card p-3.5 sm:p-4">
            <div className="grid gap-3 lg:grid-cols-[minmax(240px,320px)_1fr_auto]">
              <div>
                <label htmlFor="map-city-search" className="label-caps mb-1.5 block">
                  Find a city
                </label>
                <CitySearch
                  inputId="map-city-search"
                  onSelect={(city) => setRequestedCityId(city.id)}
                  navigateOnSelect={false}
                  className="[&_input]:h-[38px]"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <span className="label-caps mb-1.5 flex items-center justify-between">
                    Temperature range
                    <span className="font-mono text-[10px] normal-case tracking-normal text-muted">
                      {formatTemperature(effectiveRange.min, unit, { withUnit: true })} –{' '}
                      {formatTemperature(effectiveRange.max, unit, { withUnit: true })}
                    </span>
                  </span>
                  <div className="flex h-[38px] flex-col justify-center gap-1.5 rounded-lg border border-line bg-card px-3">
                    <div className="flex items-center gap-2">
                      <span className="w-7 shrink-0 font-mono text-[9.5px] text-faint">MIN</span>
                      <input
                        type="range"
                        aria-label="Minimum temperature"
                        min={bounds.min}
                        max={bounds.max}
                        step={1}
                        value={Math.min(effectiveRange.min, effectiveRange.max - 1)}
                        onChange={(event) => {
                          const nextMin = Math.min(Number(event.target.value), effectiveRange.max - 1)
                          setRange({ min: nextMin, max: effectiveRange.max })
                        }}
                        className="h-1 w-full cursor-pointer appearance-none rounded-full bg-line-strong"
                        style={{ accentColor: 'var(--cold)' }}
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-7 shrink-0 font-mono text-[9.5px] text-faint">MAX</span>
                      <input
                        type="range"
                        aria-label="Maximum temperature"
                        min={bounds.min}
                        max={bounds.max}
                        step={1}
                        value={Math.max(effectiveRange.max, effectiveRange.min + 1)}
                        onChange={(event) => {
                          const nextMax = Math.max(Number(event.target.value), effectiveRange.min + 1)
                          setRange({ min: effectiveRange.min, max: nextMax })
                        }}
                        className="h-1 w-full cursor-pointer appearance-none rounded-full bg-line-strong"
                        style={{ accentColor: 'var(--warm)' }}
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label htmlFor="condition-filter" className="label-caps mb-1.5 block">
                    Weather condition
                  </label>
                  <div className="relative">
                    <Filter
                      size={14}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-faint"
                    />
                    <select
                      id="condition-filter"
                      className="select pl-8"
                      value={condition}
                      onChange={(event) => setCondition(event.target.value)}
                    >
                      <option value="all">All conditions</option>
                      {availableConditions.map((key) => (
                        <option key={key} value={key}>
                          {conditionLabel(key)}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="flex items-end">
                <button
                  type="button"
                  onClick={resetFilters}
                  disabled={!filtersActive}
                  className="btn h-[38px] w-full text-[12.5px] lg:w-auto"
                >
                  <RotateCcw size={13} />
                  Reset
                </button>
              </div>
            </div>

            {filtersActive ? (
              <p className="mt-2.5 flex items-center gap-1.5 border-t border-line pt-2.5 text-[11px] text-faint">
                <SlidersHorizontal size={11} />
                Filters applied — {filtered.length} matching {filtered.length === 1 ? 'city' : 'cities'}. The side panel
                follows the visible set.
              </p>
            ) : null}
          </div>

          <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
            <div className="card overflow-hidden">
              <div className="p-3">
                {isLoading ? (
                  <Skeleton className="h-[600px] rounded-xl" />
                ) : filtered.length === 0 ? (
                  <EmptyState
                    title="No cities match these filters"
                    description={`Nothing is currently within ${formatTemperature(effectiveRange.min, unit, { withUnit: true })} – ${formatTemperature(effectiveRange.max, unit, { withUnit: true })}${condition !== 'all' ? ` with ${conditionLabel(condition).toLowerCase()} conditions` : ''}.`}
                    action={
                      <button type="button" onClick={resetFilters} className="btn text-[12.5px]">
                        Clear filters
                      </button>
                    }
                    className="h-[600px]"
                  />
                ) : (
                  <WeatherMap
                    readings={filtered}
                    selectedCityId={selectedCityId}
                    onSelectCity={setRequestedCityId}
                    height="600px"
                    scrollWheelZoom
                    focusSelected
                  />
                )}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-4 py-2.5">
                <span className="flex items-center gap-3 text-[10.5px] text-faint">
                  <span className="flex items-center gap-1.5">
                    <span className="size-1.5 rounded-full bg-success" />
                    {filtered.length} {filtered.length === 1 ? 'marker' : 'markers'} plotted
                  </span>
                  <span className="hidden sm:inline">
                    Unit: {temperatureUnitLabel(unit)} · temp range {formatTemperature(bounds.min, unit)} –{' '}
                    {formatTemperature(bounds.max, unit)}
                  </span>
                </span>
                <span className="font-mono text-[10px] text-faint">{cities.length} monitored cities</span>
              </div>
            </div>

            <div className="space-y-4">
              {isLoading ? (
                <div className="card p-5">
                  <Skeleton className="h-3 w-24" />
                  <Skeleton className="mt-3 h-10 w-36" />
                  <Skeleton className="mt-4 h-[180px] w-full" />
                </div>
              ) : selectedReading ? (
                <CityWeatherCard reading={selectedReading} />
              ) : (
                <EmptyState title="Select a city" description="Choose a marker on the map to see details." />
              )}

              <div className="card p-4">
                <p className="label-caps">Coverage</p>
                <p className="mt-2 text-[12.5px] leading-relaxed text-muted">
                  WeatherSense monitors 20 metropolitan areas across the United States. Marker colors follow the shared
                  temperature scale and update on each refresh cycle.
                </p>
                <div className="mt-3 flex items-center gap-2 border-t border-line pt-3">
                  <span
                    className={cn(
                      'size-1.5 rounded-full',
                      loading ? 'bg-warning' : 'bg-success',
                    )}
                  />
                  <span className="text-[11px] text-faint">
                    {loading ? 'Synchronising city positions…' : 'All coordinates resolved'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
