import { cn } from '@/utils/cn'

export function LoadingSpinner({ size = 22, className, label = 'Loading' }) {
  return (
    <span
      role="status"
      aria-label={label}
      className={cn('inline-flex items-center justify-center', className)}
      style={{ width: size, height: size }}
    >
      <span
        className="animate-spin rounded-full border-2 border-line-strong border-t-accent"
        style={{ width: size, height: size }}
      />
    </span>
  )
}
