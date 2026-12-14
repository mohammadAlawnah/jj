import { Pill } from '@/components/common/Pill'
import { statusMeta } from '@/utils/monitoringStatus'
import { cn } from '@/utils/cn'

export function StatusPill({ status, className }) {
  const meta = statusMeta(status)

  return (
    <Pill tone={meta.tone} dot className={cn('capitalize', className)}>
      {meta.label}
    </Pill>
  )
}
