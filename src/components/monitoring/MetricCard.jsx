import { cn } from '@/utils/cn'

const TONES = {
  neutral: 'bg-elevated text-muted',
  accent: 'bg-accent-soft text-accent',
  success: 'bg-success-soft text-success',
  warning: 'bg-warning-soft text-warning',
  danger: 'bg-danger-soft text-danger',
  cold: 'bg-cold-soft text-cold',
  warm: 'bg-warm-soft text-warm',
}

/** Dense KPI tile for the monitoring dashboard. */
export function MetricCard({ label, value, unit, icon: Icon, tone = 'neutral', hint, loading = false, className }) {
  if (loading) {
    return (
      <div className={cn('rounded-xl border border-line bg-card p-3', className)}>
        <div className="skeleton h-2.5 w-20" />
        <div className="skeleton mt-2.5 h-6 w-16" />
        <div className="skeleton mt-2 h-2 w-24" />
      </div>
    )
  }

  return (
    <div className={cn('rounded-xl border border-line bg-card p-3 transition-colors hover:border-line-strong', className)}>
      <div className="flex items-start justify-between gap-2">
        <p className="text-[10.5px] font-medium uppercase tracking-[0.06em] text-faint">{label}</p>
        {Icon ? (
          <span className={cn('flex size-6 shrink-0 items-center justify-center rounded-md', TONES[tone] ?? TONES.neutral)}>
            <Icon size={12.5} strokeWidth={1.9} />
          </span>
        ) : null}
      </div>
      <p className="mt-2 flex items-baseline gap-1 text-[20px] font-semibold tabular-nums tracking-[-0.03em] text-ink">
        {value}
        {unit ? <span className="text-[10.5px] font-medium text-faint">{unit}</span> : null}
      </p>
      {hint ? <p className="mt-0.5 truncate text-[10px] text-faint">{hint}</p> : null}
    </div>
  )
}
