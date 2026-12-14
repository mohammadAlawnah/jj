import { BrainCircuit, CalendarClock, Gauge, Sparkles, Timer } from 'lucide-react'
import { SectionCard } from '@/components/common/SectionCard'
import { ErrorState } from '@/components/common/ErrorState'
import { MetricCard } from './MetricCard'
import { StatusPill } from './StatusPill'
import { useNow } from '@/hooks/useNow'
import { formatCompact, formatDateTime, formatDecimal, formatLatency, formatRelativeTime } from '@/utils/format'

function ModelMetric({ label, value, suffix }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border border-line bg-canvas/40 px-2.5 py-2">
      <span className="text-[10.5px] text-faint">{label}</span>
      <span className="font-mono text-[11.5px] font-medium text-ink">
        {value}
        {suffix ? <span className="ml-0.5 text-[9.5px] font-normal text-faint">{suffix}</span> : null}
      </span>
    </div>
  )
}

/** ML inference telemetry and model health. */
export function MLMonitoring({ data, loading, error, onRetry }) {
  const now = useNow(30000)
  const metrics = data?.metrics
  const hasMetrics = metrics && Object.values(metrics).some((value) => value !== null && value !== undefined)

  return (
    <SectionCard
      title="ML model monitoring"
      description="Prediction service health and model performance"
      icon={BrainCircuit}
      actions={data ? <StatusPill status={data.status} /> : null}
      bodyClassName="p-3.5"
    >
      {error && !data ? (
        <ErrorState error={error} onRetry={onRetry} compact />
      ) : (
        <>
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-card px-3 py-2.5">
            <div className="min-w-0">
              <p className="truncate text-[12px] font-medium text-ink">{data?.modelName ?? 'Model not reported'}</p>
              <p className="mt-0.5 font-mono text-[10px] text-faint">
                {data?.modelVersion ?? '—'} {data?.framework ? `· ${data.framework}` : ''}
              </p>
            </div>
            <span className="flex items-center gap-1.5 rounded-md bg-accent-soft px-1.5 py-0.5 text-[10px] font-semibold text-accent">
              <Sparkles size={10} />
              inference
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <MetricCard
              label="Prediction requests"
              value={loading ? '—' : formatCompact(data?.predictionRequests) ?? '—'}
              hint="since service start"
              icon={BrainCircuit}
              tone="accent"
              loading={loading}
            />
            <MetricCard
              label="Avg latency"
              value={loading ? '—' : formatLatency(data?.avgLatencyMs)}
              hint="per inference"
              icon={Timer}
              tone="cold"
              loading={loading}
            />
            <MetricCard
              label="p95 latency"
              value={loading ? '—' : formatLatency(data?.p95LatencyMs)}
              hint="tail behaviour"
              icon={Gauge}
              tone="warning"
              loading={loading}
            />
            <MetricCard
              label="Last prediction"
              value={loading ? '—' : data?.lastPredictionAt ? formatRelativeTime(data.lastPredictionAt, now) : '—'}
              hint="most recent request"
              icon={CalendarClock}
              tone="neutral"
              loading={loading}
            />
          </div>

          <div className="mt-3">
            <p className="label-caps mb-1.5">Model performance</p>
            {loading ? (
              <div className="grid grid-cols-2 gap-1.5">
                {Array.from({ length: 4 }).map((_, index) => (
                  <div key={index} className="skeleton h-9 rounded-lg" />
                ))}
              </div>
            ) : hasMetrics ? (
              <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                {metrics.mae !== null && metrics.mae !== undefined ? (
                  <ModelMetric label="MAE" value={formatDecimal(metrics.mae, 2)} suffix="°C" />
                ) : null}
                {metrics.rmse !== null && metrics.rmse !== undefined ? (
                  <ModelMetric label="RMSE" value={formatDecimal(metrics.rmse, 2)} suffix="°C" />
                ) : null}
                {metrics.r2 !== null && metrics.r2 !== undefined ? (
                  <ModelMetric label="R²" value={formatDecimal(metrics.r2, 3)} />
                ) : null}
                {metrics.accuracyWithin2C !== null && metrics.accuracyWithin2C !== undefined ? (
                  <ModelMetric label="Within 2°C" value={formatDecimal(metrics.accuracyWithin2C, 1)} suffix="%" />
                ) : null}
              </div>
            ) : (
              <div className="rounded-lg border border-dashed border-line px-3 py-3 text-[10.5px] leading-relaxed text-faint">
                Performance metrics were not returned by <code className="font-mono">/monitoring/ml</code>. Add a{' '}
                <code className="font-mono">metrics</code> object to the response to populate this block.
              </div>
            )}
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-2.5 text-[10px] text-faint">
            <span>
              Trained <span className="text-muted">{data?.lastTrainedAt ? formatDateTime(data.lastTrainedAt) : '—'}</span>
            </span>
            <span className="font-mono">{data?.predictionRequests ? 'serving' : 'idle'}</span>
          </div>
        </>
      )}
    </SectionCard>
  )
}
