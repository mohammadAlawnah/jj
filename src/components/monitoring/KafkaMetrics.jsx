import { ArrowDownToLine, ArrowUpFromLine, Database, Gauge, Layers, Radio, TimerReset } from 'lucide-react'
import { SectionCard } from '@/components/common/SectionCard'
import { ErrorState } from '@/components/common/ErrorState'
import { MetricCard } from './MetricCard'
import { MonitoringChart } from './MonitoringChart'
import { StatusPill } from './StatusPill'
import { useChartPalette } from '@/hooks/useChartPalette'
import { formatCompact, formatNumber, formatRelativeTime, formatTime } from '@/utils/format'
import { useNow } from '@/hooks/useNow'

/** Kafka ingestion telemetry. */
export function KafkaMetrics({ data, loading, error, onRetry }) {
  const palette = useChartPalette()
  const now = useNow(30000)

  return (
    <SectionCard
      title="Kafka ingestion"
      description="Message flow through the streaming tier"
      icon={Database}
      actions={data ? <StatusPill status={data.status} /> : null}
      bodyClassName="p-3.5"
    >
      {error && !data ? (
        <ErrorState error={error} onRetry={onRetry} compact />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-2">
            <MetricCard
              label="Messages received"
              value={loading ? '—' : formatCompact(data?.messagesReceived) ?? '—'}
              hint={data?.messagesReceived ? formatNumber(data.messagesReceived) : 'reported by Kafka'}
              icon={ArrowDownToLine}
              tone="accent"
              loading={loading}
            />
            <MetricCard
              label="Messages processed"
              value={loading ? '—' : formatCompact(data?.messagesProcessed) ?? '—'}
              hint={
                data?.messagesReceived && data?.messagesProcessed
                  ? `${(((data.messagesProcessed / data.messagesReceived) * 100) || 100).toFixed(2)}% of received`
                  : 'consumer output'
              }
              icon={ArrowUpFromLine}
              tone="success"
              loading={loading}
            />
            <MetricCard
              label="Throughput"
              value={loading ? '—' : formatNumber(data?.throughputPerSecond)}
              unit="msg/s"
              hint="rolling average"
              icon={Gauge}
              tone="cold"
              loading={loading}
            />
            <MetricCard
              label="Consumer lag"
              value={loading ? '—' : formatNumber(data?.consumerLag)}
              unit="msgs"
              hint={data?.consumerLag > 500 ? 'above target' : 'within target'}
              icon={TimerReset}
              tone={data?.consumerLag > 500 ? 'warning' : 'neutral'}
              loading={loading}
            />
          </div>

          <div className="mt-3">
            <div className="mb-1.5 flex items-center justify-between">
              <p className="label-caps">Throughput · msg/s</p>
              <span className="font-mono text-[9.5px] text-faint">5 min buckets</span>
            </div>
            <MonitoringChart
              data={data?.throughputSeries}
              color={palette.accent}
              title="Kafka throughput"
              unitLabel="msg/s"
              height={132}
              formatter={(value) => `${formatNumber(value)} msg/s`}
            />
          </div>

          <div className="mt-3 space-y-2 border-t border-line pt-2.5">
            <div className="flex flex-wrap items-center gap-1.5">
              {(data?.topics ?? []).map((topic) => (
                <span
                  key={topic}
                  className="inline-flex items-center gap-1 rounded border border-line bg-canvas/50 px-1.5 py-0.5 font-mono text-[9.5px] text-muted"
                >
                  <Radio size={8.5} />
                  {topic}
                </span>
              ))}
              {!data?.topics?.length ? <span className="text-[10px] text-faint">No topics reported</span> : null}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-faint">
              <span className="flex items-center gap-1.5">
                <Layers size={10} />
                {data?.partitions === null || data?.partitions === undefined ? '—' : `${data.partitions} partitions`}
              </span>
              <span>
                last message{' '}
                <span className="text-muted">
                  {data?.lastMessageAt ? formatRelativeTime(data.lastMessageAt, now) : data?.updatedAt ? formatTime(data.updatedAt) : '—'}
                </span>
              </span>
            </div>
          </div>
        </>
      )}
    </SectionCard>
  )
}
