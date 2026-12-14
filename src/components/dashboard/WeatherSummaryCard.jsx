import { cn } from '@/utils/cn'

const TONES = {
  accent: { box: 'bg-accent-soft text-accent', value: 'text-ink' },
  warm: { box: 'bg-warm-soft text-warm', value: 'text-ink' },
  cold: { box: 'bg-cold-soft text-cold', value: 'text-ink' },
  success: { box: 'bg-success-soft text-success', value: 'text-ink' },
  warning: { box: 'bg-warning-soft text-warning', value: 'text-ink' },
  danger: { box: 'bg-danger-soft text-danger', value: 'text-ink' },
  neutral: { box: 'bg-elevated text-muted', value: 'text-ink' },
}

/** KPI tile used on the Overview front row. */
export function WeatherSummaryCard({ icon: Icon, label, value, hint, tone = 'accent', suffix, className, loading = false }) {
  const palette = TONES[tone] ?? TONES.accent

  if (loading) {
    return (
      <div className={cn('card p-4', className)}>
        <div className="flex items-start justify-between">
          <div className="w-full space-y-2.5">
            <div className="skeleton h-2.5 w-20" />
            <div className="skeleton h-7 w-16" />
          </div>
          <div className="skeleton size-8 rounded-lg" />
        </div>
        <div className="skeleton mt-4 h-2.5 w-24" />
      </div>
    )
  }

  return (
    <div className={cn('card card-hover group p-4', className)}>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[11px] font-medium uppercase tracking-[0.07em] text-faint">{label}</p>
          <p className={cn('metric-value mt-2 flex items-baseline gap-1 text-[26px]', palette.value)}>
            {value}
            {suffix ? <span className="text-[12px] font-medium text-faint">{suffix}</span> : null}
          </p>
        </div>
        {Icon ? (
          <span className={cn('flex size-8 shrink-0 items-center justify-center rounded-lg', palette.box)}>
            <Icon size={16} strokeWidth={1.9} />
          </span>
        ) : null}
      </div>
      {hint ? <p className="mt-3 truncate text-[11.5px] text-muted">{hint}</p> : null}
    </div>
  )
}
