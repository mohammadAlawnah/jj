import { cn } from '@/utils/cn'

/**
 * Shared Recharts tooltip. Keeping one implementation guarantees consistent
 * spacing, typography and theming across every chart on every page.
 */
export function ChartTooltip({ active, payload, label, heading, formatter, footer, labelFormatter, className }) {
  if (!active || !payload || payload.length === 0) return null
  const displayLabel = labelFormatter ? labelFormatter(label) : label

  return (
    <div
      className={cn(
        'min-w-[148px] rounded-lg border border-line bg-panel px-3 py-2.5 shadow-[var(--shadow-pop)]',
        className,
      )}
    >
      {heading ? <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-faint">{heading}</p> : null}
      {label !== undefined && label !== null ? (
        <p className="text-[12px] font-medium text-ink">{displayLabel}</p>
      ) : null}
      <div className="mt-1 space-y-1">
        {payload.map((entry) => {
          const value = formatter ? formatter(entry.value, entry) : entry.value
          if (value === null || value === undefined) return null
          return (
            <div key={`${entry.dataKey}-${entry.name}`} className="flex items-center justify-between gap-4">
              <span className="flex min-w-0 items-center gap-1.5 text-[11.5px] text-muted">
                <span
                  className="size-1.5 shrink-0 rounded-full"
                  style={{ backgroundColor: entry.color ?? entry.fill ?? 'var(--accent)' }}
                />
                <span className="truncate">{entry.name}</span>
              </span>
              <span className="shrink-0 font-mono text-[11.5px] font-medium text-ink">{value}</span>
            </div>
          )
        })}
      </div>
      {footer ? <p className="mt-1.5 border-t border-line pt-1.5 text-[10.5px] text-faint">{footer}</p> : null}
    </div>
  )
}
