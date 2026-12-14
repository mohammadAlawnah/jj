import { useEffect, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { CalendarDays, CloudRain, Droplets, Gauge, RefreshCw, Thermometer, Wind } from 'lucide-react'
import { getHistorical, HISTORY_RANGES, isValidRange } from '@/api/historicalApi'
import { useAsync } from '@/hooks/useAsync'
import { useAppData } from '@/context/AppDataContext'
import { usePreferences } from '@/context/PreferencesContext'
import { PageHeader } from '@/components/common/PageHeader'
import { CitySelect } from '@/components/weather/CitySelect'
import { HistoryChart } from '@/components/weather/HistoryChart'
import { ErrorState } from '@/components/common/ErrorState'
import { EmptyState } from '@/components/common/EmptyState'
import { Skeleton } from '@/components/common/Skeleton'
import { Pill } from '@/components/common/Pill'
import { SectionCard } from '@/components/common/SectionCard'
import { useChartPalette } from '@/hooks/useChartPalette'
import { conditionColor } from '@/utils/chartTheme'
import { conditionLabel } from '@/utils/temperature'
import { formatDate, formatDateTime, formatDecimal, formatPercent, formatTemperature, formatTime, temperatureUnitLabel } from '@/utils/format'
import { cn } from '@/utils/cn'

function SummaryTile({ label, value, tone = 'text-ink', hint }) {
  return (
    <div className="px-4 py-3.5">
      <p className="text-[10.5px] font-medium uppercase tracking-[0.07em] text-faint">{label}</p>
      <p className={cn('mt-1.5 text-[20px] font-semibold tabular-nums tracking-[-0.02em]', tone)}>{value}</p>
      {hint ? <p className="mt-0.5 truncate text-[10.5px] text-faint">{hint}</p> : null}
    </div>
  )
}

function ConditionsTimeline({ points, range }) {
  const { theme } = usePreferences()

  const counts = useMemo(() => {
    const accumulator = new Map()
    points.forEach((point) => {
      accumulator.set(point.condition, (accumulator.get(point.condition) ?? 0) + 1)
    })
    return [...accumulator.entries()].sort((a, b) => b[1] - a[1])
  }, [points])

  return (
    <SectionCard
      title="Weather conditions over time"
      description={`${points.length} ${range === '24h' || range === '7d' ? 'observations' : 'daily records'} · sequence left → right`}
      icon={CloudRain}
    >
      <div className="flex h-9 w-full gap-[2px] overflow-hidden rounded-md" role="img" aria-label="Weather condition timeline">
        {points.map((point) => (
          <span
            key={point.timestamp}
            className="min-w-[2px] flex-1 transition-opacity hover:opacity-80"
            style={{ backgroundColor: conditionColor(theme, point.condition) }}
            title={`${range === '24h' || range === '7d' ? formatTime(point.timestamp) : formatDate(point.timestamp)} · ${conditionLabel(point.condition)}`}
          />
        ))}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line pt-3">
        {counts.map(([key, count]) => (
          <span key={key} className="flex items-center gap-1.5 text-[11px] text-muted">
            <span className="size-2 rounded-full" style={{ backgroundColor: conditionColor(theme, key) }} />
            {conditionLabel(key)}
            <span className="font-mono text-[10px] text-faint">{count}</span>
          </span>
        ))}
        <span className="ml-auto font-mono text-[10px] text-faint">
          {formatDateTime(points[0]?.timestamp)} → {formatDateTime(points[points.length - 1]?.timestamp)}
        </span>
      </div>
    </SectionCard>
  )
}

export default function HistoricalData() {
  const { cities, loading: contextLoading, refresh: refreshContext, defaultCityId } = useAppData()
  const { unit, defaultCityId: preferredCityId } = usePreferences()
  const [searchParams, setSearchParams] = useSearchParams()

  const requestedCity = searchParams.get('city')
  const fallbackCityId = useMemo(() => {
    if (cities.some((city) => city.id === preferredCityId)) return preferredCityId
    if (cities.some((city) => city.id === defaultCityId)) return defaultCityId
    return cities[0]?.id ?? ''
  }, [cities, preferredCityId, defaultCityId])

  const cityId = cities.some((city) => city.id === requestedCity) ? requestedCity : fallbackCityId
  const requestedRange = searchParams.get('range')
  const range = isValidRange(requestedRange) ? requestedRange : '24h'

  useEffect(() => {
    if (!cityId) return
    if (requestedCity !== cityId || requestedRange !== range) {
      setSearchParams({ city: cityId, range }, { replace: true })
    }
  }, [cityId, range, requestedCity, requestedRange, setSearchParams])

  const { data, loading, error, refetch } = useAsync(
    async () => (cityId ? getHistorical(cityId, range) : null),
    [cityId, range],
  )

  const palette = useChartPalette()
  const points = data?.points ?? []
  const summary = data?.summary
  const isLoading = (loading || contextLoading) && !data
  const isObservation = range === '24h' || range === '7d'

  const setRange = (nextRange) => {
    setSearchParams({ city: cityId, range: nextRange }, { replace: true })
  }

  const handleRetry = () => {
    refetch()
    refreshContext()
  }

  return (
    <div className="space-y-4 sm:space-y-5">
      <PageHeader
        title="Historical Data"
        description="Temperature, humidity, wind and condition history for any monitored city, with summary statistics for the selected window."
        meta={
          data ? <Pill tone="neutral">{data.rangeLabel}</Pill> : null
        }
        actions={
          <>
            <CitySelect
              cities={cities}
              value={cityId}
              onChange={(nextCity) => setSearchParams({ city: nextCity, range }, { replace: true })}
              ariaLabel="Select a city for historical data"
              className="w-full sm:w-[220px]"
            />
            <button type="button" onClick={handleRetry} className="btn btn-icon h-[38px] w-[38px]" aria-label="Refresh history">
              <RefreshCw size={14} className={loading ? 'animate-spin' : undefined} />
            </button>
          </>
        }
      />

      <div className="card flex flex-col gap-3 p-3.5 sm:flex-row sm:items-center sm:justify-between sm:p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="label-caps mr-1 flex items-center gap-1.5">
            <CalendarDays size={11} />
            Window
          </span>
          <div className="flex flex-wrap gap-1 rounded-lg border border-line bg-canvas/60 p-1" role="group" aria-label="Historical date range">
            {HISTORY_RANGES.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setRange(option.value)}
                aria-pressed={range === option.value}
                className={cn(
                  'h-7 rounded-md px-2.5 text-[11.5px] font-medium transition-colors',
                  range === option.value
                    ? 'bg-accent-soft text-accent'
                    : 'text-muted hover:bg-elevated hover:text-ink',
                )}
              >
                {option.value}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[10.5px] text-faint">
          <span>
            Granularity: <span className="text-muted">{data?.granularity ?? '—'}</span>
          </span>
          <span>
            Samples: <span className="font-mono text-muted">{summary?.samples ?? points.length}</span>
          </span>
          <span>
            Generated: <span className="text-muted">{data?.generatedAt ? formatDateTime(data.generatedAt) : '—'}</span>
          </span>
        </div>
      </div>

      {error && !data ? (
        <ErrorState error={error} onRetry={handleRetry} />
      ) : isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-[104px] rounded-2xl" />
          <Skeleton className="h-[300px] rounded-2xl" />
          <div className="grid gap-4 lg:grid-cols-2">
            <Skeleton className="h-[280px] rounded-2xl" />
            <Skeleton className="h-[280px] rounded-2xl" />
          </div>
        </div>
      ) : !data || points.length === 0 ? (
        <EmptyState
          icon={CalendarDays}
          title="No historical records"
          description="The backend returned no observations for this city and window."
          action={
            <button type="button" onClick={handleRetry} className="btn text-[12.5px]">
              Try again
            </button>
          }
        />
      ) : (
        <div className="space-y-4">
          <div className="card grid grid-cols-2 divide-line sm:grid-cols-3 lg:grid-cols-6 lg:divide-x">
            <SummaryTile
              label="Average temp"
              value={formatTemperature(summary?.avgTemperature, unit, { withUnit: true })}
              hint={`${temperatureUnitLabel(unit)} mean`}
            />
            <SummaryTile
              label="Minimum"
              value={formatTemperature(summary?.minTemperature, unit, { withUnit: true })}
              tone="text-cold"
              hint="window low"
            />
            <SummaryTile
              label="Maximum"
              value={formatTemperature(summary?.maxTemperature, unit, { withUnit: true })}
              tone="text-warm"
              hint="window high"
            />
            <SummaryTile
              label="Humidity"
              value={formatPercent(summary?.avgHumidity)}
              hint="average relative"
            />
            <SummaryTile
              label="Wind"
              value={summary?.avgWindSpeed === null || summary?.avgWindSpeed === undefined ? '—' : `${formatDecimal(summary.avgWindSpeed, 1)} mph`}
              hint="average speed"
            />
            <SummaryTile
              label="Precipitation"
              value={summary?.totalPrecipitation === null || summary?.totalPrecipitation === undefined ? '—' : `${formatDecimal(summary.totalPrecipitation, 1)} mm`}
              hint={summary?.dominantCondition ? `dominant: ${conditionLabel(summary.dominantCondition)}` : 'total in window'}
            />
          </div>

          <HistoryChart
            points={points}
            dataKey="temperature"
            title="Temperature history"
            description={`${isObservation ? 'Observations' : 'Daily records'} for ${data.city?.name ?? 'selected city'} · ${data.rangeLabel}`}
            icon={Thermometer}
            color={palette.accent}
            range={range}
            height={280}
            formatter={(value) => formatTemperature(value, unit, { withUnit: true })}
            valueSuffix="°"
          />

          <div className="grid gap-4 lg:grid-cols-2">
            <HistoryChart
              points={points}
              dataKey="humidity"
              title="Humidity"
              description="Relative humidity through the window"
              icon={Droplets}
              color={palette.cold}
              range={range}
              height={220}
              formatter={(value) => `${Math.round(value)}%`}
              valueSuffix="%"
            />
            <HistoryChart
              points={points}
              dataKey="windSpeed"
              title="Wind speed"
              description="Average wind speed in mph"
              icon={Wind}
              color={palette.success}
              range={range}
              chartType="line"
              height={220}
              formatter={(value) => `${formatDecimal(value, 1)} mph`}
              valueSuffix=""
            />
          </div>

          <ConditionsTimeline points={points} range={range} />
        </div>
      )}

      <div className="flex items-center gap-2 px-1 text-[10.5px] text-faint">
        <Gauge size={11} />
        <span>
          Historical values are returned by <code className="font-mono text-muted">GET /historical/{'{city}'}?range=</code>
          {range}. The frontend renders exactly what the API provides.
        </span>
      </div>
    </div>
  )
}
