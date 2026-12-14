import { useEffect, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Bell, BellRing, FilterX, RefreshCw, ShieldAlert } from 'lucide-react'
import { getAlerts } from '@/api/alertsApi'
import { useAsync } from '@/hooks/useAsync'
import { useAppData } from '@/context/AppDataContext'
import { PageHeader } from '@/components/common/PageHeader'
import { AlertCard } from '@/components/weather/AlertCard'
import { ErrorState } from '@/components/common/ErrorState'
import { EmptyState } from '@/components/common/EmptyState'
import { Skeleton } from '@/components/common/Skeleton'
import { Pill } from '@/components/common/Pill'
import { ALERT_SEVERITIES, ALERT_STATUSES, SEVERITY_META, severityMeta } from '@/utils/alerts'
import { isMockMode } from '@/config/appConfig'
import { cn } from '@/utils/cn'
import { formatNumber } from '@/utils/format'

const DEFAULT_STATUS = 'active'

function SummaryTile({ severity, count, selected, onSelect }) {
  const meta = SEVERITY_META[severity]
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={cn(
        'group flex flex-col items-start gap-2 rounded-xl border p-3.5 text-left transition-colors',
        selected ? 'border-accent-line bg-accent-soft' : 'border-line bg-card hover:border-line-strong hover:bg-elevated/40',
      )}
    >
      <span className="flex w-full items-center justify-between">
        <span className="text-[10.5px] font-medium uppercase tracking-[0.07em] text-faint">{meta.label}</span>
        <span className={cn('size-2 rounded-full', meta.dot)} />
      </span>
      <span className="metric-value text-[24px] text-ink">{formatNumber(count)}</span>
      <span className="text-[10.5px] text-faint">{selected ? 'filtering list' : 'click to filter'}</span>
    </button>
  )
}

export default function Alerts() {
  const { alerts: allAlerts, loading: contextLoading, refresh: refreshContext } = useAppData()
  const [searchParams, setSearchParams] = useSearchParams()

  const severity = searchParams.get('severity') ?? 'all'
  const status = searchParams.get('status') ?? DEFAULT_STATUS
  const city = searchParams.get('city') ?? 'all'

  const validSeverity = severity === 'all' || ALERT_SEVERITIES.includes(severity)
  const validStatus = status === 'all' || ALERT_STATUSES.includes(status)

  useEffect(() => {
    if (!validSeverity || !validStatus) {
      setSearchParams({}, { replace: true })
    }
  }, [validSeverity, validStatus, setSearchParams])

  const {
    data: fetchedAlerts,
    loading,
    error,
    refetch,
  } = useAsync(
    async () =>
      getAlerts({
        severity: validSeverity ? severity : 'all',
        status: validStatus ? status : 'all',
        city,
      }),
    [severity, status, city, validSeverity, validStatus],
  )

  // Defensive client-side pass: if a live backend ignores a query parameter the
  // filter still behaves as the user expects.
  const filteredAlerts = useMemo(() => {
    const source = fetchedAlerts ?? []
    return source.filter((alert) => {
      if (severity !== 'all' && alert.severity !== severity) return false
      if (status !== 'all' && alert.status !== status) return false
      if (city !== 'all' && alert.cityId !== city) return false
      return true
    })
  }, [fetchedAlerts, severity, status, city])

  const activeCounts = useMemo(() => {
    const counts = { critical: 0, high: 0, medium: 0, low: 0 }
    allAlerts
      .filter((alert) => alert.status === 'active')
      .forEach((alert) => {
        counts[alert.severity] = (counts[alert.severity] ?? 0) + 1
      })
    return counts
  }, [allAlerts])

  const activeTotal = allAlerts.filter((alert) => alert.status === 'active').length

  const cityOptions = useMemo(() => {
    const map = new Map()
    allAlerts.forEach((alert) => {
      if (alert.cityId) map.set(alert.cityId, `${alert.city}${alert.stateCode ? `, ${alert.stateCode}` : ''}`)
    })
    return [...map.entries()].sort((a, b) => a[1].localeCompare(b[1]))
  }, [allAlerts])

  const filtersActive = severity !== 'all' || status !== DEFAULT_STATUS || city !== 'all'

  const updateFilter = (key, value) => {
    const next = {}
    if (severity !== 'all') next.severity = severity
    if (status !== DEFAULT_STATUS) next.status = status
    if (city !== 'all') next.city = city
    if (value === 'all' || (key === 'status' && value === DEFAULT_STATUS)) delete next[key]
    else next[key] = value
    setSearchParams(next, { replace: true })
  }

  const resetFilters = () => setSearchParams({}, { replace: true })
  const handleRefresh = () => {
    refetch()
    refreshContext()
  }

  const isLoading = (loading || contextLoading) && !fetchedAlerts

  return (
    <div className="space-y-4 sm:space-y-5">
      <PageHeader
        title="Weather Alerts"
        description="Advisories issued for monitored cities. Severity, status and location filters are applied to the backend query."
        meta={
          <Pill tone={activeTotal ? 'danger' : 'success'} dot>
            {activeTotal} active
          </Pill>
        }
        actions={
          <button type="button" onClick={handleRefresh} className="btn h-9 text-[12.5px]" disabled={loading}>
            <RefreshCw size={13} className={loading ? 'animate-spin' : undefined} />
            Refresh
          </button>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {ALERT_SEVERITIES.map((level) => (
          <SummaryTile
            key={level}
            severity={level}
            count={activeCounts[level] ?? 0}
            selected={severity === level}
            onSelect={() => updateFilter('severity', severity === level ? 'all' : level)}
          />
        ))}
      </div>

      <div className="card flex flex-col gap-3 p-3.5 sm:flex-row sm:items-end sm:justify-between sm:p-4">
        <div className="grid flex-1 gap-3 sm:grid-cols-3">
          <div>
            <label htmlFor="alert-severity" className="label-caps mb-1.5 block">
              Severity
            </label>
            <select
              id="alert-severity"
              className="select"
              value={severity}
              onChange={(event) => updateFilter('severity', event.target.value)}
            >
              <option value="all">All severities</option>
              {ALERT_SEVERITIES.map((level) => (
                <option key={level} value={level}>
                  {severityMeta(level).label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="alert-city" className="label-caps mb-1.5 block">
              City
            </label>
            <select
              id="alert-city"
              className="select"
              value={city}
              onChange={(event) => updateFilter('city', event.target.value)}
            >
              <option value="all">All cities</option>
              {cityOptions.map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="alert-status" className="label-caps mb-1.5 block">
              Status
            </label>
            <select
              id="alert-status"
              className="select"
              value={status}
              onChange={(event) => updateFilter('status', event.target.value)}
            >
              <option value="active">Active</option>
              <option value="monitoring">Monitoring</option>
              <option value="resolved">Resolved</option>
              <option value="all">All statuses</option>
            </select>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:pb-0.5">
          <span className="hidden text-[11px] text-faint sm:inline">
            {formatNumber(filteredAlerts.length)} {filteredAlerts.length === 1 ? 'alert' : 'alerts'}
          </span>
          <button
            type="button"
            onClick={resetFilters}
            disabled={!filtersActive}
            className="btn h-[38px] w-full text-[12.5px] sm:w-auto"
          >
            <FilterX size={13} />
            Reset filters
          </button>
        </div>
      </div>

      {isMockMode ? (
        <div className="flex items-center gap-2 rounded-lg border border-warning/20 bg-warning-soft px-3 py-2 text-[11.5px] text-warning">
          <ShieldAlert size={13} />
          These advisories are demonstration records from the mock provider, not official NWS bulletins.
        </div>
      ) : null}

      {error && !fetchedAlerts ? (
        <ErrorState error={error} onRetry={handleRefresh} />
      ) : isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="card p-4 pl-[18px]">
              <div className="flex gap-2">
                <Skeleton className="h-[22px] w-16" />
                <Skeleton className="h-[22px] w-20" />
              </div>
              <Skeleton className="mt-3 h-4 w-1/2" />
              <Skeleton className="mt-2 h-3 w-full" />
              <Skeleton className="mt-1.5 h-3 w-2/3" />
            </div>
          ))}
        </div>
      ) : filteredAlerts.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={Bell}
            title="No alerts match these filters"
            description={
              filtersActive
                ? 'Try widening the severity, status or city filter.'
                : 'The backend currently reports no weather advisories for the monitored cities.'
            }
            action={
              filtersActive ? (
                <button type="button" onClick={resetFilters} className="btn text-[12.5px]">
                  Clear filters
                </button>
              ) : null
            }
          />
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center justify-between px-0.5">
            <p className="flex items-center gap-1.5 text-[11px] text-faint">
              <BellRing size={11} />
              Showing {filteredAlerts.length} of {allAlerts.length} alerts · {status === 'all' ? 'all statuses' : status}
            </p>
            <span className="font-mono text-[10px] text-faint">sorted by severity then time</span>
          </div>
          {[...filteredAlerts]
            .sort(
              (a, b) =>
                severityMeta(a.severity).order - severityMeta(b.severity).order ||
                new Date(b.issuedAt).getTime() - new Date(a.issuedAt).getTime(),
            )
            .map((alert) => (
              <AlertCard key={alert.id} alert={alert} variant="card" />
            ))}
        </div>
      )}
    </div>
  )
}
