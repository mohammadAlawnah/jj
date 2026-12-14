import { useEffect, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { BrainCircuit, Clock, MapPin, RefreshCw, Sparkles, TrendingUp } from 'lucide-react'
import { getForecast } from '@/api/forecastApi'
import { useAsync } from '@/hooks/useAsync'
import { useAppData } from '@/context/AppDataContext'
import { usePreferences } from '@/context/PreferencesContext'
import { PageHeader } from '@/components/common/PageHeader'
import { CitySelect } from '@/components/weather/CitySelect'
import { ForecastChart } from '@/components/weather/ForecastChart'
import { WeatherDetails } from '@/components/weather/WeatherDetails'
import { ConditionBadge } from '@/components/weather/ConditionBadge'
import { WeatherIcon } from '@/components/weather/WeatherIcon'
import { ErrorState } from '@/components/common/ErrorState'
import { EmptyState } from '@/components/common/EmptyState'
import { Pill } from '@/components/common/Pill'
import { Skeleton } from '@/components/common/Skeleton'
import { SectionCard } from '@/components/common/SectionCard'
import { useNow } from '@/hooks/useNow'
import {
  formatDateTime,
  formatRelativeTime,
  formatTemperature,
  temperatureUnitLetter,
  toDisplayTemperature,
} from '@/utils/format'
import { temperatureColor } from '@/utils/temperature'
import { config, isMockMode } from '@/config/appConfig'
import { cn } from '@/utils/cn'

function confidenceTone(confidence) {
  if (confidence === null || confidence === undefined) return 'text-faint'
  if (confidence >= 0.85) return 'text-success'
  if (confidence >= 0.7) return 'text-warning'
  return 'text-danger'
}

export default function Forecast() {
  const { cities, readings, loading: contextLoading, error: contextError, refresh: refreshContext, defaultCityId } =
    useAppData()
  const { unit, defaultCityId: preferredCityId } = usePreferences()
  const [searchParams, setSearchParams] = useSearchParams()
  const now = useNow(30000)

  const requestedCity = searchParams.get('city')
  const fallbackCityId = useMemo(() => {
    if (cities.some((city) => city.id === preferredCityId)) return preferredCityId
    if (cities.some((city) => city.id === defaultCityId)) return defaultCityId
    return cities[0]?.id ?? ''
  }, [cities, preferredCityId, defaultCityId])

  const cityId = cities.some((city) => city.id === requestedCity) ? requestedCity : fallbackCityId

  // Keep the URL canonical so the page is shareable.
  useEffect(() => {
    if (cityId && requestedCity !== cityId) {
      setSearchParams({ city: cityId }, { replace: true })
    }
  }, [cityId, requestedCity, setSearchParams])

  const {
    data: forecast,
    loading,
    error,
    refetch,
  } = useAsync(async () => (cityId ? getForecast(cityId) : null), [cityId])

  const selectedCity = cities.find((city) => city.id === cityId) ?? null
  const fallbackReading = readings.find((reading) => reading.cityId === cityId) ?? null
  const current = forecast?.current ?? fallbackReading
  const predictions = forecast?.predictions ?? []
  const cityName = forecast?.city?.name ?? selectedCity?.name ?? fallbackReading?.city ?? '—'
  const stateCode = forecast?.city?.stateCode ?? selectedCity?.stateCode ?? fallbackReading?.stateCode ?? ''

  const isLoading = loading || (contextLoading && !forecast)

  const handleCityChange = (nextCityId) => {
    setSearchParams({ city: nextCityId }, { replace: true })
  }

  const handleRetry = () => {
    refetch()
    refreshContext()
  }

  return (
    <div className="space-y-4 sm:space-y-5">
      <PageHeader
        title="Forecast"
        description="Short-range temperature predictions from the backend model, alongside the latest measured conditions."
        meta={
          <Pill tone={isMockMode ? 'warning' : 'success'} dot>
            {isMockMode ? 'Demonstration model' : 'Live model'}
          </Pill>
        }
        actions={
          <>
            <CitySelect
              cities={cities}
              value={cityId}
              onChange={handleCityChange}
              ariaLabel="Select a city for the forecast"
              className="w-full sm:w-[240px]"
            />
            <button
              type="button"
              onClick={handleRetry}
              className="btn btn-icon h-[38px] w-[38px]"
              aria-label="Refresh forecast"
            >
              <RefreshCw size={14} className={loading ? 'animate-spin' : undefined} />
            </button>
          </>
        }
      />

      {(error || (contextError && !forecast)) && !isLoading ? (
        <ErrorState error={error ?? contextError} onRetry={handleRetry} />
      ) : (
        <>
          <div className="grid gap-4 xl:grid-cols-3">
            <div className="space-y-4 xl:col-span-2">
              <section className="card overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-3.5">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="flex size-7 items-center justify-center rounded-md bg-elevated text-muted">
                      <MapPin size={14} />
                    </span>
                    <div className="min-w-0">
                      <h2 className="truncate text-[14px] font-semibold text-ink">
                        {cityName}
                        {stateCode ? <span className="ml-1.5 text-[11.5px] font-medium text-faint">{stateCode}</span> : null}
                      </h2>
                      <p className="text-[11px] text-faint">Current measured conditions</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Pill tone="accent">Measured</Pill>
                    {current ? (
                      <span className="text-[10.5px] text-faint">observed {formatRelativeTime(current.updatedAt, now)}</span>
                    ) : null}
                  </div>
                </div>

                {isLoading ? (
                  <div className="p-5">
                    <div className="flex items-center justify-between">
                      <div className="space-y-3">
                        <Skeleton className="h-3 w-28" />
                        <Skeleton className="h-12 w-40" />
                        <Skeleton className="h-3 w-32" />
                      </div>
                      <Skeleton className="size-20 rounded-2xl" />
                    </div>
                    <div className="mt-6 grid grid-cols-2 gap-4 border-t border-line pt-4 sm:grid-cols-3">
                      {Array.from({ length: 6 }).map((_, index) => (
                        <Skeleton key={index} className="h-10 w-full" />
                      ))}
                    </div>
                  </div>
                ) : !current ? (
                  <EmptyState
                    title="No current conditions"
                    description="The API did not return a current observation for this city."
                  />
                ) : (
                  <div className="p-5">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <div className="flex items-start gap-1.5">
                          <span
                            className="metric-value text-[56px] leading-none"
                            style={{ color: temperatureColor(current.temperature) }}
                          >
                            {formatTemperature(current.temperature, unit)}
                          </span>
                          <span className="mt-2 text-[13px] font-medium text-faint">{temperatureUnitLetter(unit)}</span>
                        </div>
                        <div className="mt-2 flex flex-wrap items-center gap-3">
                          <ConditionBadge condition={current.condition} />
                          <span className="text-[11.5px] text-faint">
                            Feels like {formatTemperature(current.feelsLike, unit, { withUnit: true })}
                          </span>
                        </div>
                      </div>
                      <span
                        className="flex size-16 items-center justify-center rounded-2xl border"
                        style={{
                          color: temperatureColor(current.temperature),
                          backgroundColor: `${temperatureColor(current.temperature)}14`,
                          borderColor: `${temperatureColor(current.temperature)}2e`,
                        }}
                      >
                        <WeatherIcon condition={current.condition} size={30} strokeWidth={1.5} />
                      </span>
                    </div>

                    <div className="mt-5 border-t border-line pt-4">
                      <WeatherDetails reading={current} columns={3} />
                    </div>
                  </div>
                )}
              </section>

              {isLoading ? (
                <Skeleton className="h-[380px] rounded-2xl" />
              ) : (
                <ForecastChart forecast={forecast} />
              )}
            </div>

            <div className="space-y-4">
              <SectionCard
                title="Next 3 hours"
                description="Predicted temperature · backend model output"
                icon={Sparkles}
                bodyClassName="p-3"
              >
                {isLoading ? (
                  <div className="space-y-2.5">
                    {Array.from({ length: 3 }).map((_, index) => (
                      <Skeleton key={index} className="h-[92px] w-full rounded-xl" />
                    ))}
                  </div>
                ) : predictions.length === 0 ? (
                  <EmptyState
                    icon={TrendingUp}
                    title="No predictions available"
                    description="The backend returned no forecast rows for this city."
                    className="py-8"
                  />
                ) : (
                  <div className="space-y-2.5">
                    {predictions.map((prediction) => {
                      const delta =
                        current && prediction.temperature !== null
                          ? Math.round(
                              toDisplayTemperature(prediction.temperature, unit) -
                                toDisplayTemperature(current.temperature, unit),
                            )
                          : null
                      const confidencePct =
                        prediction.confidence === null ? null : Math.round(prediction.confidence * 100)

                      return (
                        <div
                          key={prediction.horizonHours}
                          className="rounded-xl border border-line bg-canvas/40 px-3.5 py-3 transition-colors hover:border-line-strong"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.06em] text-faint">
                                <Clock size={10.5} />
                                +{prediction.horizonHours} {prediction.horizonHours === 1 ? 'hour' : 'hours'}
                              </p>
                              <p
                                className="metric-value mt-1.5 text-[28px]"
                                style={{ color: temperatureColor(prediction.temperature) }}
                              >
                                {formatTemperature(prediction.temperature, unit)}
                                <span className="ml-0.5 text-[11px] font-medium text-faint">{temperatureUnitLetter(unit)}</span>
                              </p>
                            </div>
                            <div className="text-right">
                              <span
                                className={cn(
                                  'inline-flex items-center gap-1 rounded-md border border-line px-1.5 py-0.5 font-mono text-[10.5px]',
                                  delta === null ? 'text-faint' : delta > 0 ? 'text-warm' : delta < 0 ? 'text-cold' : 'text-muted',
                                )}
                              >
                                {delta === null ? '—' : `${delta > 0 ? '+' : ''}${delta}°`}
                              </span>
                              {prediction.predictedAt ? (
                                <p className="mt-1.5 text-[10px] text-faint">{formatDateTime(prediction.predictedAt)}</p>
                              ) : null}
                            </div>
                          </div>

                          <div className="mt-2.5">
                            <div className="flex items-center justify-between text-[10px]">
                              <span className="text-faint">Confidence</span>
                              <span className={cn('font-mono font-medium', confidenceTone(prediction.confidence))}>
                                {confidencePct === null ? 'not reported' : `${confidencePct}%`}
                              </span>
                            </div>
                            <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-elevated">
                              <div
                                className="h-full rounded-full bg-accent transition-[width] duration-500"
                                style={{ width: `${confidencePct ?? 0}%` }}
                              />
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
                <p className="mt-2.5 px-1 text-[10px] leading-relaxed text-faint">
                  Predictions are generated server-side. The frontend never infers or interpolates temperatures.
                </p>
              </SectionCard>

              <SectionCard title="Model information" icon={BrainCircuit} bodyClassName="p-4">
                {isLoading ? (
                  <div className="space-y-2.5">
                    <Skeleton className="h-3 w-2/3" />
                    <Skeleton className="h-3 w-1/2" />
                    <Skeleton className="h-3 w-3/4" />
                  </div>
                ) : forecast?.model ? (
                  <dl className="space-y-2.5 text-[12px]">
                    <div className="flex items-start justify-between gap-3">
                      <dt className="text-faint">Model</dt>
                      <dd className="text-right font-medium text-ink">{forecast.model.name}</dd>
                    </div>
                    <div className="flex items-start justify-between gap-3">
                      <dt className="text-faint">Version</dt>
                      <dd className="font-mono text-[11.5px] text-ink">{forecast.model.version}</dd>
                    </div>
                    {forecast.model.framework ? (
                      <div className="flex items-start justify-between gap-3">
                        <dt className="text-faint">Runtime</dt>
                        <dd className="text-right text-muted">{forecast.model.framework}</dd>
                      </div>
                    ) : null}
                    <div className="flex items-start justify-between gap-3">
                      <dt className="text-faint">Horizon</dt>
                      <dd className="text-ink">+{forecast.model.horizonHours}h</dd>
                    </div>
                    {forecast.model.trainedAt ? (
                      <div className="flex items-start justify-between gap-3">
                        <dt className="text-faint">Trained</dt>
                        <dd className="text-right text-muted">{formatDateTime(forecast.model.trainedAt)}</dd>
                      </div>
                    ) : null}
                    <div className="flex items-start justify-between gap-3 border-t border-line pt-2.5">
                      <dt className="text-faint">Generated</dt>
                      <dd className="text-right font-mono text-[10.5px] text-muted">
                        {forecast.generatedAt ? formatDateTime(forecast.generatedAt) : '—'}
                      </dd>
                    </div>
                  </dl>
                ) : (
                  <p className="text-[12px] leading-relaxed text-muted">
                    The backend did not include model metadata in this response. Predictions are still rendered exactly
                    as returned.
                  </p>
                )}

                <div className="mt-3 flex items-center gap-2 rounded-lg border border-line bg-canvas/40 px-2.5 py-2">
                  <span className={cn('size-1.5 rounded-full', isMockMode ? 'bg-warning' : 'bg-success')} />
                  <p className="text-[10.5px] text-faint">
                    {isMockMode ? 'Demo provider · not a live forecast' : `Source ${config.apiBaseUrl}`}
                  </p>
                </div>
              </SectionCard>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
