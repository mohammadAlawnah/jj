import { Inbox } from 'lucide-react'
import { cn } from '@/utils/cn'

/** Honest empty state — used when the backend returns no rows, not as decoration. */
export function EmptyState({ icon: Icon = Inbox, title, description, action, className }) {
  return (
    <div className={cn('flex flex-col items-center justify-center px-6 py-12 text-center', className)}>
      <span className="flex size-11 items-center justify-center rounded-xl border border-line bg-elevated text-faint">
        <Icon size={20} strokeWidth={1.7} />
      </span>
      <p className="mt-3.5 text-sm font-medium text-ink">{title}</p>
      {description ? <p className="mt-1 max-w-sm text-[13px] leading-relaxed text-muted">{description}</p> : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  )
}
