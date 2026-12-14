import { conditionLabel, conditionTone, normalizeConditionKey } from '@/utils/temperature'
import { cn } from '@/utils/cn'
import { WeatherIcon } from './WeatherIcon'

const TONE_CLASSES = {
  accent: 'text-accent',
  cold: 'text-cold',
  muted: 'text-muted',
  warning: 'text-warning',
  warm: 'text-warm',
}

/** Condition icon + label. `tone` controls only the icon color. */
export function ConditionBadge({ condition, className, showIcon = true, labelClassName }) {
  const key = normalizeConditionKey(condition)
  const tone = conditionTone(key)
  return (
    <span className={cn('inline-flex items-center gap-1.5', className)}>
      {showIcon ? <WeatherIcon condition={key} size={15} className={TONE_CLASSES[tone] ?? 'text-muted'} /> : null}
      <span className={cn('text-[12.5px] font-medium text-muted', labelClassName)}>{conditionLabel(key)}</span>
    </span>
  )
}
