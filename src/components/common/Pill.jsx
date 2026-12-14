import { cn } from '@/utils/cn'

const TONES = {
  neutral: 'text-muted bg-elevated border-line',
  accent: 'text-accent bg-accent-soft border-accent/25',
  success: 'text-success bg-success-soft border-success/25',
  warning: 'text-warning bg-warning-soft border-warning/25',
  danger: 'text-danger bg-danger-soft border-danger/25',
  warm: 'text-warm bg-warm-soft border-warm/25',
  cold: 'text-cold bg-cold-soft border-cold/25',
}

export function Pill({ tone = 'neutral', children, className, dot = false }) {
  return (
    <span className={cn('badge', TONES[tone] ?? TONES.neutral, className)}>
      {dot ? <span className={cn('size-1.5 rounded-full bg-current')} aria-hidden="true" /> : null}
      {children}
    </span>
  )
}
