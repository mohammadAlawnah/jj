import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowUpRight,
  BellRing,
  Building2,
  Droplets,
  Thermometer,
  ThermometerSnowflake,
  ThermometerSun,
  RefreshCw,
} from 'lucide-react'
import { useAppData } from '@/context/AppDataContext'
import { usePreferences } from '@/context/PreferencesContext'
import { PageHeader } from '@/components/common/PageHeader'
import { WeatherSummaryCard } from '@/components/dashboard/WeatherSummaryCard'
import { WeatherMap } from '@/components/dashboard/WeatherMap'
import { TemperatureChart } from '@/components/dashboard/TemperatureChart'
import { WeatherDistribution } from '@/components/dashboard/WeatherDistribution'
import { RecentAlerts } from '@/components/dashboard/RecentAlerts'
import { CityWeatherCard } from '@/components/weather/CityWeatherCard'
import { ErrorState } from '@/components/common/ErrorState'
import { EmptyState } from '@/components/common/EmptyState'
import { Pill } from '@/components/common/Pill'
import { Skeleton } from '@/components/common/Skeleton'
import { useNow } from '@/hooks/useNow'
import { formatDecimal, formatPercent, formatRelativeTime, formatTemperature, temperatureUnitLetter, temperatureUnitLabel } from '@/utils/format'
import { severityMeta } from '@/utils/alerts'

export default function Overview() {
  const { readings, cities, alerts, loading, error, refresh, lastUpdated, refreshing } = useAppData()
  const { unit, defaultCityId } = usePreferences()
  const now = useNow(30000)

  const [requestedCityId, setRequestedCityId] = useState(defaultCityId)

  // Derived, not synced in an effect: when the backend snapshot no longer
  // contains the requested city, fall back to the first monitored city.
  const selectedCityId = readings.some((reading) => reading.cityId === requestedCityId)
    ? requestedCityId
    : (readings[0]?.cityId ?? requestedCityId)
  const selectedReading = readings.find((reading) => reading.cityId === selectedCityId) ?? null

  const stats = useMemo(() => {
    if (!readings.length) return null
    const temperatures = readings.map((reading) => reading.temperature)
    const humidities = readings.map((reading) => reading.humidity).filter((value) => value !== null)
    const hottest = readings.reduce((a, b) => (a.temperature > b.temperature ? a : b))
    const coldest = readings.reduce((a, b) => (a.temperature < b.temperature ? a : b))
    const active = alerts.filter((alert) => alert.status === 'active')
    const critical = active.filter((alert) => alert.severity === 'critical').length

    return {
      average: temperatures.reduce((sum, value) => sum + value, 0) / temperatures.length,
      hottest,
      coldest,
      averageHumidity: humidities.length ? humidities.reduce((sum, value) => sum + value, 0) / humidities.length : null,
      activeAlerts: active.length,
      criticalAlerts: critical,
      cityCount: readings.length,
    }
  }, [readings, alerts])

  const isLoading = loading && readings.length === 0

  if (error && readings.length === 0) {
    return (
      <div className="space-y-5">
        <PageHeader title="Overview" description="Real-time conditions across the WeatherSense monitoring network." />
        <ErrorState error={error} onRetry={refresh} />
      </div>
    )
  }

  const firstActiveAlert = alerts
    .filter((alert) => alert.status === 'active')
    .sort((a, b) => severityMeta(a.severity).order - severityMeta(b.severity).order)[0]

  return (
    <div className="space-y-4 sm:space-y-5">
      <PageHeader
        title="Overview"
        description="Real-time conditions, active advisories and temperature distribution across the monitoring network."
        meta={
          <Pill tone="accent" dot>
            {readings.length || cities.length} cities online
          </Pill>
        }
        actions={
          <>
            <span className="hidden items-center gap-1.5 text-[11.5px] text-faint sm:flex">
              {lastUpdated ? `Last sync ${formatRelativeTime(lastUpdated, now)}` : 'Awaiting first sync'}
            </span>
            <button type="button" onClick={refresh} disabled={refreshing} className="btn h-9 text-[12.5px]">
              <RefreshCw size={13} className={refreshing ? 'animate-spin' : undefined} />
              Refresh
            </button>
            <Link to="/map" className="btn btn-accent h-9 text-[12.5px]">
              Open map
              <ArrowUpRight size={13} />
            </Link>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        <WeatherSummaryCard
          icon={Thermometer}
          label="Average temp"
          value={stats ? formatTemperature(stats.average, unit) : '—'}
          suffix={temperatureUnitLetter(unit)}
          hint={`${readings.length} city mean`}
          tone="accent"
          loading={isLoading}
        />
        <WeatherSummaryCard
          icon={ThermometerSun}
          label="Highest"
          value={stats ? formatTemperature(stats.hottest.temperature, unit) : '—'}
          suffix={stats ? `${temperatureUnitLetter(unit)} · ${stats.hottest.city}` : undefined}
          hint={stats ? `${stats.hottest.city}, ${stats.hottest.stateCode}` : '—'}
          tone="warm"
          loading={isLoading}
        />
        <WeatherSummaryCard
          icon={ThermometerSnowflake}
          label="Lowest"
          value={stats ? formatTemperature(stats.coldest.temperature, unit) : '—'}
          suffix={stats ? `${temperatureUnitLetter(unit)} · ${stats.coldest.city}` : undefined}
          hint={stats ? `${stats.coldest.city}, ${stats.coldest.stateCode}` : '—'}
          tone="cold"
          loading={isLoading}
        />
        <WeatherSummaryCard
          icon={Droplets}
          label="Avg humidity"
          value={stats ? formatPercent(stats.averageHumidity) : '—'}
          hint={stats ? `${formatDecimal(stats.averageHumidity, 0)}% network mean` : '—'}
          tone="cold"
          loading={isLoading}
        />
        <WeatherSummaryCard
          icon={BellRing}
          label="Active alerts"
          value={stats ? stats.activeAlerts : '—'}
          suffix={stats?.criticalAlerts ? `${stats.criticalAlerts} critical` : undefined}
          hint={firstActiveAlert ? firstActiveAlert.title : stats ? 'No active advisories' : '—'}
          tone={stats?.criticalAlerts ? 'danger' : 'warning'}
          loading={isLoading}
        />
        <WeatherSummaryCard
          icon={Building2}
          label="Monitored cities"
          value={stats ? stats.cityCount : cities.length || '—'}
          hint="20-city US coverage"
          tone="success"
          loading={isLoading}
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <div className="card flex flex-col overflow-hidden xl:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-3.5">
            <div>
              <h2 className="text-[14px] font-semibold text-ink">Live weather map</h2>
              <p className="mt-0.5 text-[11.5px] text-faint">
                Select a marker to inspect local conditions · colored by temperature
              </p>
            </div>
            <Pill tone="neutral">{temperatureUnitLabel(unit)} scale</Pill>
          </div>
          <div className="min-h-[470px] flex-1 p-3">
            {isLoading ? (
              <Skeleton className="h-full min-h-[470px] rounded-xl" />
            ) : readings.length === 0 ? (
              <EmptyState
                title="Map data unavailable"
                description="No city coordinates were returned by the API."
                className="h-full min-h-[470px]"
              />
            ) : (
              <WeatherMap
                readings={readings}
                selectedCityId={selectedCityId}
                onSelectCity={setRequestedCityId}
                fill
                showLegend
              />
            )}
          </div>
        </div>

        <div className="flex flex-col gap-4">
          {isLoading ? (
            <div className="card p-5">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="mt-3 h-9 w-32" />
              <Skeleton className="mt-4 h-[150px] w-full" />
            </div>
          ) : selectedReading ? (
            <CityWeatherCard reading={selectedReading} />
          ) : (
            <EmptyState title="No city selected" description="Pick a city marker on the map." />
          )}
          <WeatherDistribution readings={readings} loading={isLoading} />
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <TemperatureChart readings={readings} loading={isLoading} />
        </div>
        <RecentAlerts alerts={alerts} loading={isLoading} />
      </div>
    </div>
  )
}
