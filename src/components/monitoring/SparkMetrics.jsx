import { CheckCircle2, Clock, Cog, DatabaseZap, Timer, XCircle } from 'lucide-react'
import { SectionCard } from '@/components/common/SectionCard'
import { ErrorState } from '@/components/common/ErrorState'
import { MetricCard } from './MetricCard'
import { MonitoringChart } from './MonitoringChart'
import { StatusPill } from './StatusPill'
import { useChartPalette } from '@/hooks/useChartPalette'
import { formatCompact, formatDuration, formatNumber } from '@/utils/format'
import { useNow } from '@/hooks/useNow'
import { formatRelativeTime } from '@/utils/format'

/** Spark micro-batch telemetry. */
export function SparkMetrics({ data, loading, error, onRetry }) {
  const palette = useChartPalette()
  const now = useNow(30000)
  const successRate =
    data?.jobsExecuted && data?.completedJobs !== null
      ? (data.completedJobs / data.jobsExecuted) * 100
      : null

  return (
    <SectionCard
      title="Spark processing"
      description="Structured streaming jobs and batch health"
      icon={Cog}
      actions={data ? <StatusPill status={data.status} /> : null}
      bodyClassName="p-3.5"
    >
      {error && !data ? (
        <ErrorState error={error} onRetry={onRetry} compact />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-2">
            <MetricCard
              label="Jobs executed"
              value={loading ? '—' : formatNumber(data?.jobsExecuted)}
              hint={data?.application ?? 'Spark application'}
              icon={DatabaseZap}
              tone="accent"
              loading={loading}
            />
            <MetricCard
              label="Completed"
              value={loading ? '—' : formatNumber(data?.completedJobs)}
              hint={successRate === null ? 'success count' : `${successRate.toFixed(1)}% success rate`}
              icon={CheckCircle2}
              tone="success"
              loading={loading}
            />
            <MetricCard
              label="Failed"
              value={loading ? '—' : formatNumber(data?.failedJobs)}
              hint={data?.failedJobs ? 'requires review' : 'no failures reported'}
              icon={XCircle}
              tone={data?.failedJobs ? 'danger' : 'neutral'}
              loading={loading}
            />
            <MetricCard
              label="Avg processing"
              value={loading ? '—' : formatDuration(data?.avgProcessingMs)}
              hint={data?.batchIntervalSeconds ? `${data.batchIntervalSeconds}s micro-batch` : 'per job'}
              icon={Timer}
              tone="cold"
              loading={loading}
            />
          </div>

          <div className="mt-2.5 rounded-xl border border-line bg-card px-3 py-2.5">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-[10.5px] text-faint">
                <Clock size={10.5} />
                Records processed
              </span>
              <span className="font-mono text-[12px] font-medium text-ink">
                {loading ? '—' : formatCompact(data?.recordsProcessed) ?? '—'}
              </span>
            </div>
          </div>

          <div className="mt-3">
            <div className="mb-1.5 flex items-center justify-between">
              <p className="label-caps">Job processing time · ms</p>
              <span className="font-mono text-[9.5px] text-faint">last 2 hours</span>
            </div>
            <MonitoringChart
              data={data?.series}
              color={palette.warm}
              title="Spark processing time"
              unitLabel="ms"
              height={140}
              formatter={(value) => formatDuration(value)}
            />
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-2.5 text-[10px] text-faint">
            <span>
              Application <span className="font-mono text-muted">{data?.application ?? '—'}</span>
            </span>
            <span>
              last run{' '}
              <span className="text-muted">
                {data?.lastRunAt ? formatRelativeTime(data.lastRunAt, now) : '—'}
              </span>
            </span>
          </div>
        </>
      )}
    </SectionCard>
  )
}
