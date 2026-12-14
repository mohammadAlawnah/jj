import { RefreshCw, TriangleAlert } from 'lucide-react'
import { cn } from '@/utils/cn'

/** Normalized API failure with a retry action. Used by every data surface. */
export function ErrorState({
  error,
  onRetry,
  title = 'Could not load data',
  compact = false,
  className,
}) {
  return (
    <div
      role="alert"
      className={cn(
        'flex flex-col items-start gap-3 rounded-xl border border-danger/25 bg-danger-soft/60 p-4',
        compact ? 'sm:flex-row sm:items-center sm:justify-between' : 'sm:p-5',
        className,
      )}
    >
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-danger/12 text-danger">
          <TriangleAlert size={16} />
        </span>
        <div className="min-w-0">
          <p className="text-sm font-medium text-ink">{title}</p>
          <p className="mt-0.5 text-[13px] leading-relaxed text-muted">
            {error?.message ?? 'An unexpected error occurred.'}
          </p>
          {error?.status ? (
            <p className="mt-1 font-mono text-[11px] text-faint">
              HTTP {error.status} · {error.code}
            </p>
          ) : null}
        </div>
      </div>
      {onRetry ? (
        <button type="button" onClick={onRetry} className="btn btn-icon shrink-0" aria-label="Retry request">
          <RefreshCw size={14} />
        </button>
      ) : null}
    </div>
  )
}
