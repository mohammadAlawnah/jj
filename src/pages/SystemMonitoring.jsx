import { ArrowRight, Activity, RefreshCw, ServerCog } from 'lucide-react'
import { useMonitoringData } from '@/hooks/useMonitoringData'
import { usePreferences } from '@/context/PreferencesContext'
import { PageHeader } from '@/components/common/PageHeader'
import { SectionCard } from '@/components/common/SectionCard'
import { KafkaMetrics } from '@/components/monitoring/KafkaMetrics'
import { SparkMetrics } from '@/components/monitoring/SparkMetrics'
import { BloomFilterMetrics } from '@/components/monitoring/BloomFilterMetrics'
import { MLMonitoring } from '@/components/monitoring/MLMonitoring'
import { Pill } from '@/components/common/Pill'
import { useNow } from '@/hooks/useNow'
import { formatRelativeTime, formatDateTime } from '@/utils/format'
import { statusTone } from '@/utils/monitoringStatus'
import { config, isMockMode } from '@/config/appConfig'
import { cn } from '@/utils/cn'

const TONE_DOT = {
  success: 'bg-success',
  warning: 'bg-warning',
  danger: 'bg-danger',
  neutral: 'bg-faint',
}

function PipelineStage({ label, status, detail }) {
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-1 px-1">
      <div className="flex items-center gap-1.5">
        <span className={cn('size-1.5 shrink-0 rounded-full', TONE_DOT[statusTone(status)] ?? TONE_DOT.neutral)} />
        <span className="truncate text-[11.5px] font-medium text-ink">{label}</span>
      </div>
      <span className="truncate text-[9.5px] text-faint">{detail}</span>
      <span className="text-[9px] font-medium uppercase tracking-[0.06em] text-faint">
        {status ?? 'unknown'}
      </span>
    </div>
  )
}

export default function SystemMonitoring() {
  const { kafka, spark, bloom, ml, errors, loading, updatedAt, refresh } = useMonitoringData()
  const { refreshSeconds } = usePreferences()
  const now = useNow(30000)

  const anyError = Object.keys(errors).length > 0

  const stages = [
    { label: 'Kafka', status: kafka?.status ?? (errors.kafka ? 'down' : 'unknown'), detail: `${kafka?.partitions ?? '—'} partitions` },
    { label: 'Spark', status: spark?.status ?? (errors.spark ? 'down' : 'unknown'), detail: spark?.application ?? 'streaming app' },
    { label: 'Bloom filter', status: bloom?.status ?? (errors.bloom ? 'down' : 'unknown'), detail: 'membership index' },
    { label: 'ML model', status: ml?.status ?? (errors.ml ? 'down' : 'unknown'), detail: ml?.modelVersion ? `v${ml.modelVersion}` : 'inference' },
    {
      label: 'API layer',
      status: anyError ? 'degraded' : isMockMode ? 'degraded' : 'operational',
      detail: isMockMode ? 'demo provider' : 'FastAPI',
    },
  ]

  return (
    <div className="space-y-4 sm:space-y-5">
      <PageHeader
        title="System Monitoring"
        description="Operational telemetry for the WeatherSense ingestion, processing and inference stack."
        meta={
          <Pill tone={anyError ? 'warning' : 'success'} dot>
            {anyError ? 'Partial telemetry' : 'All systems nominal'}
          </Pill>
        }
        actions={
          <>
            <span className="hidden items-center gap-1.5 text-[11px] text-faint sm:flex">
              {refreshSeconds > 0 ? `Auto-refresh ${refreshSeconds}s` : 'Auto-refresh paused'}
              {updatedAt ? ` · synced ${formatRelativeTime(updatedAt, now)}` : ''}
            </span>
            <button type="button" onClick={refresh} className="btn h-9 text-[12.5px]" disabled={loading}>
              <RefreshCw size={13} className={loading ? 'animate-spin' : undefined} />
              Refresh
            </button>
          </>
        }
      />

      <div className="card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="flex size-7 items-center justify-center rounded-md bg-elevated text-muted">
              <ServerCog size={14} />
            </span>
            <div>
              <p className="text-[13px] font-semibold text-ink">Pipeline status</p>
              <p className="text-[10.5px] text-faint">
                City feeds → Kafka → Spark → Bloom filter → ML inference → API
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {updatedAt ? (
              <span className="font-mono text-[9.5px] text-faint">{formatDateTime(updatedAt)}</span>
            ) : null}
            <Pill tone={isMockMode ? 'warning' : 'success'}>{isMockMode ? 'Demo telemetry' : 'Live telemetry'}</Pill>
          </div>
        </div>

        <div className="overflow-x-auto">
          <div className="flex min-w-[560px] items-stretch gap-1 px-3 py-3.5">
            {stages.map((stage, index) => (
              <div key={stage.label} className="flex flex-1 items-center gap-1">
                <PipelineStage {...stage} />
                {index < stages.length - 1 ? <ArrowRight size={12} className="shrink-0 text-faint/70" /> : null}
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-4 py-2.5 text-[10px] text-faint">
          <span className="flex items-center gap-1.5">
            <Activity size={10.5} />
            Metrics sourced from <code className="font-mono text-muted">/monitoring/*</code>
            {isMockMode ? ' · generated by the local mock provider' : ` · ${config.apiBaseUrl}`}
          </span>
          <span>contract: kafka · spark · bloom-filter · ml</span>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <KafkaMetrics data={kafka} loading={loading && !kafka} error={errors.kafka} onRetry={refresh} />
        <SparkMetrics data={spark} loading={loading && !spark} error={errors.spark} onRetry={refresh} />
        <BloomFilterMetrics data={bloom} loading={loading && !bloom} error={errors.bloom} onRetry={refresh} />
        <MLMonitoring data={ml} loading={loading && !ml} error={errors.ml} onRetry={refresh} />
      </div>

      <SectionCard
        title="Backend contract"
        description="Endpoints this dashboard reads; swap them in api/endpoints.js if your FastAPI routes differ"
        bodyClassName="p-0"
      >
        <div className="grid divide-y divide-line sm:grid-cols-2 sm:divide-x sm:divide-y-0">
          <ul className="divide-y divide-line">
            {[
              ['Kafka', 'GET /monitoring/kafka'],
              ['Spark', 'GET /monitoring/spark'],
            ].map(([label, endpoint]) => (
              <li key={label} className="flex items-center justify-between gap-3 px-4 py-2.5">
                <span className="text-[11.5px] text-muted">{label}</span>
                <code className="font-mono text-[10.5px] text-accent">{endpoint}</code>
              </li>
            ))}
          </ul>
          <ul className="divide-y divide-line">
            {[
              ['Bloom filter', 'GET /monitoring/bloom-filter'],
              ['ML model', 'GET /monitoring/ml'],
            ].map(([label, endpoint]) => (
              <li key={label} className="flex items-center justify-between gap-3 px-4 py-2.5">
                <span className="text-[11.5px] text-muted">{label}</span>
                <code className="font-mono text-[10.5px] text-accent">{endpoint}</code>
              </li>
            ))}
          </ul>
        </div>
      </SectionCard>
    </div>
  )
}
