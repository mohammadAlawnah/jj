import { AlertTriangle, CheckCircle2, Layers, MemoryStick, Search, Target, XCircle } from 'lucide-react'
import { SectionCard } from '@/components/common/SectionCard'
import { ErrorState } from '@/components/common/ErrorState'
import { MetricCard } from './MetricCard'
import { StatusPill } from './StatusPill'
import { formatCompact, formatDecimal, formatNumber, formatPercent } from '@/utils/format'
import { cn } from '@/utils/cn'

/**
 * Bloom filter effectiveness. The false-positive gauge is scaled 0–2% so the
 * 1% target marker sits at the midpoint; the fill is capped at full width and
 * the numeric value is always shown alongside it.
 */
export function BloomFilterMetrics({ data, loading, error, onRetry }) {
  const target = data?.targetFalsePositiveRate ?? 1
  const rate = data?.falsePositiveRate
  const gaugeMax = Math.max(2, target * 2)
  const gaugeWidth = rate === null || rate === undefined ? 0 : Math.min((rate / gaugeMax) * 100, 100)
  const overTarget = rate !== null && rate !== undefined && rate > target

  const totalLookups = data?.totalLookups
  const positive = data?.positiveMatches
  const negative = data?.negativeMatches
  const posShare = totalLookups && positive !== null && positive !== undefined ? (positive / totalLookups) * 100 : null

  return (
    <SectionCard
      title="Bloom filter performance"
      description="Membership checks for the hot query path"
      icon={Layers}
      actions={data ? <StatusPill status={data.status} /> : null}
      bodyClassName="p-3.5"
    >
      {error && !data ? (
        <ErrorState error={error} onRetry={onRetry} compact />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-2">
            <MetricCard
              label="Total lookups"
              value={loading ? '—' : formatCompact(data?.totalLookups) ?? '—'}
              hint="cumulative membership checks"
              icon={Search}
              tone="accent"
              loading={loading}
            />
            <MetricCard
              label="Positive matches"
              value={loading ? '—' : formatCompact(data?.positiveMatches) ?? '—'}
              hint={posShare === null ? 'potentially present' : `${formatDecimal(posShare, 1)}% of lookups`}
              icon={CheckCircle2}
              tone="success"
              loading={loading}
            />
            <MetricCard
              label="Negative matches"
              value={loading ? '—' : formatCompact(data?.negativeMatches) ?? '—'}
              hint="definitely absent"
              icon={XCircle}
              tone="cold"
              loading={loading}
            />
            <MetricCard
              label="False positive rate"
              value={loading ? '—' : formatPercent(rate, { digits: 2 })}
              hint={overTarget ? `above ${formatDecimal(target, 2)}% target` : `within ${formatDecimal(target, 2)}% target`}
              icon={overTarget ? AlertTriangle : Target}
              tone={overTarget ? 'warning' : 'success'}
              loading={loading}
            />
          </div>

          <div className="mt-3 rounded-xl border border-line bg-card p-3">
            <div className="flex items-center justify-between text-[10.5px]">
              <span className="text-faint">False-positive rate vs target</span>
              <span className={cn('font-mono font-medium', overTarget ? 'text-warning' : 'text-success')}>
                {rate === null || rate === undefined ? '—' : `${formatDecimal(rate, 2)}%`}
              </span>
            </div>
            <div className="relative mt-2 h-2 w-full overflow-hidden rounded-full bg-elevated">
              <div
                className={cn('h-full rounded-full transition-[width] duration-500', overTarget ? 'bg-warning' : 'bg-success')}
                style={{ width: `${gaugeWidth}%` }}
              />
              <span
                className="absolute top-1/2 h-3.5 w-[2px] -translate-y-1/2 rounded-full bg-ink/60"
                style={{ left: `${(target / gaugeMax) * 100}%` }}
                title={`Target ${target}%`}
                aria-hidden="true"
              />
            </div>
            <div className="mt-1.5 flex items-center justify-between text-[9.5px] text-faint">
              <span>0%</span>
              <span className="flex items-center gap-1">
                <span className="h-2 w-[2px] rounded bg-ink/60" /> target {formatDecimal(target, 2)}%
              </span>
              <span>{formatDecimal(gaugeMax, 0)}%</span>
            </div>
          </div>

          <div className="mt-3">
            <div className="mb-1.5 flex items-center justify-between">
              <p className="label-caps">Lookup distribution</p>
              <span className="font-mono text-[9.5px] text-faint">
                {formatNumber(totalLookups)} total
              </span>
            </div>
            {totalLookups ? (
              <>
                <div className="flex h-2 w-full overflow-hidden rounded-full bg-elevated">
                  <span
                    className="h-full bg-success"
                    style={{ width: `${Math.max(posShare ?? 0, 1)}%` }}
                    title={`Positive ${formatNumber(positive)}`}
                  />
                  <span className="h-full flex-1 bg-cold/70" title={`Negative ${formatNumber(negative)}`} />
                </div>
                <div className="mt-1.5 flex items-center gap-4 text-[10px] text-faint">
                  <span className="flex items-center gap-1.5">
                    <span className="size-1.5 rounded-full bg-success" />
                    positive <span className="font-mono text-muted">{formatCompact(positive)}</span>
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="size-1.5 rounded-full bg-cold/70" />
                    negative <span className="font-mono text-muted">{formatCompact(negative)}</span>
                  </span>
                </div>
              </>
            ) : (
              <p className="text-[10.5px] text-faint">Lookup split not reported by the API.</p>
            )}
          </div>

          <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 border-t border-line pt-2.5 text-[10px] text-faint">
            <span className="flex items-center justify-between gap-2">
              Items inserted
              <span className="font-mono text-muted">{formatCompact(data?.itemsInserted) ?? '—'}</span>
            </span>
            <span className="flex items-center justify-between gap-2">
              Hash functions
              <span className="font-mono text-muted">{data?.hashFunctions ?? '—'}</span>
            </span>
            <span className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1">
                <MemoryStick size={9.5} />
                Estimated memory
              </span>
              <span className="font-mono text-muted">
                {data?.memoryUsageMb === null || data?.memoryUsageMb === undefined
                  ? '—'
                  : `${formatDecimal(data.memoryUsageMb, 2)} MB`}
              </span>
            </span>
            <span className="flex items-center justify-between gap-2">
              Bits allocated
              <span className="font-mono text-muted">{formatCompact(data?.bitsAllocated) ?? '—'}</span>
            </span>
          </div>
        </>
      )}
    </SectionCard>
  )
}
