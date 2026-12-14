import { MapPin } from 'lucide-react'
import { useNow } from '@/hooks/useNow'
import { formatRelativeTime, formatShortTimestamp } from '@/utils/format'
import { severityMeta, statusMeta } from '@/utils/alerts'
import { Pill } from '@/components/common/Pill'
import { cn } from '@/utils/cn'

/**
 * Alert row/card used by the Overview panel and the alerts management page.
 * Severity is communicated by colour + text label (never colour alone).
 */
export function AlertCard({ alert, variant = 'row', className }) {
  const now = useNow(30000)
  const severity = severityMeta(alert.severity)
  const status = statusMeta(alert.status)

  if (variant === 'row') {
    return (
      <div className={cn('group flex items-start gap-3 py-3', className)}>
        <span className={cn('mt-1.5 size-2 shrink-0 rounded-full', severity.dot)} aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <p className="truncate text-[12.5px] font-medium text-ink">{alert.title}</p>
            <span className="text-[10px] font-semibold uppercase tracking-[0.06em] text-faint">
              {severity.label}
            </span>
          </div>
          <p className="mt-0.5 flex items-center gap-1 text-[11.5px] text-muted">
            <MapPin size={10} className="shrink-0" />
            <span className="truncate">{alert.city}</span>
            <span className="text-faint">·</span>
            <span className="shrink-0 text-faint">{formatRelativeTime(alert.issuedAt, now)}</span>
          </p>
        </div>
        <span className="shrink-0 pt-0.5 font-mono text-[10px] text-faint">{alert.stateCode}</span>
      </div>
    )
  }

  return (
    <article
      className={cn(
        'card card-hover relative overflow-hidden p-4 pl-[18px]',
        className,
      )}
    >
      <span
        className="absolute inset-y-0 left-0 w-[3px]"
        style={{ backgroundColor: severity.color }}
        aria-hidden="true"
      />
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Pill tone={alert.severity === 'critical' ? 'danger' : alert.severity === 'high' ? 'warm' : alert.severity === 'medium' ? 'warning' : 'accent'}>
              {severity.label}
            </Pill>
            <Pill tone={alert.status === 'active' ? 'danger' : alert.status === 'monitoring' ? 'warning' : 'success'}>
              {status.label}
            </Pill>
            {alert.status === 'active' ? (
              <span className="flex items-center gap-1.5 text-[10.5px] text-faint">
                <span className={cn('size-1.5 rounded-full', severity.dot)} />
                ongoing
              </span>
            ) : null}
          </div>
          <h3 className="mt-2 text-[14px] font-semibold text-ink">{alert.title}</h3>
          <p className="mt-1 max-w-2xl text-[12.5px] leading-relaxed text-muted">{alert.description}</p>
        </div>
        <div className="shrink-0 text-right">
          <p className="flex items-center justify-end gap-1 text-[12px] font-medium text-ink">
            <MapPin size={11} className="text-faint" />
            {alert.city}
            <span className="font-normal text-faint">{alert.stateCode}</span>
          </p>
          <p className="mt-0.5 text-[10.5px] text-faint" title={formatShortTimestamp(alert.issuedAt)}>
            {formatRelativeTime(alert.issuedAt, now)}
          </p>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-2.5 text-[10.5px] text-faint">
        <span>{alert.source ?? 'Weather alert feed'}</span>
        <span className="font-mono">issued {formatShortTimestamp(alert.issuedAt)}</span>
      </div>
    </article>
  )
}
