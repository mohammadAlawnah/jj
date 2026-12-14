import { cn } from '@/utils/cn'

/**
 * The canonical card: header (title, optional description, actions) + body.
 * Charts, lists and map panels all use it so vertical rhythm stays consistent.
 */
export function SectionCard({
  title,
  description,
  actions,
  icon: Icon,
  children,
  className,
  bodyClassName,
  headerClassName,
  headingLevel = 2,
}) {
  const Heading = headingLevel === 3 ? 'h3' : 'h2'
  return (
    <section className={cn('card flex flex-col overflow-hidden', className)}>
      {title || actions ? (
        <header
          className={cn(
            'flex flex-wrap items-start justify-between gap-3 border-b border-line px-5 py-3.5',
            headerClassName,
          )}
        >
          <div className="flex min-w-0 items-start gap-2.5">
            {Icon ? (
              <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-md bg-elevated text-muted">
                <Icon size={14} strokeWidth={1.9} />
              </span>
            ) : null}
            <div className="min-w-0">
              <Heading className="truncate text-[14px] font-semibold text-ink">{title}</Heading>
              {description ? <p className="mt-0.5 text-[11.5px] leading-relaxed text-faint">{description}</p> : null}
            </div>
          </div>
          {actions ? <div className="flex shrink-0 items-center gap-1.5">{actions}</div> : null}
        </header>
      ) : null}
      <div className={cn('flex-1', bodyClassName ?? 'p-5')}>{children}</div>
    </section>
  )
}
