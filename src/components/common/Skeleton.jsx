import { cn } from '@/utils/cn'

/** Shimmering placeholder block used in every loading state. */
export function Skeleton({ className, rounded = 'rounded-lg' }) {
  return <div className={cn('skeleton', rounded, className)} aria-hidden="true" />
}

export function SkeletonText({ lines = 3, className }) {
  return (
    <div className={cn('space-y-2', className)}>
      {Array.from({ length: lines }).map((_, index) => (
        <Skeleton key={index} className={cn('h-3', index === lines - 1 ? 'w-2/3' : 'w-full')} />
      ))}
    </div>
  )
}
