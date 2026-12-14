import { formatTemperature, temperatureUnitLetter } from '@/utils/format'
import { temperatureColor } from '@/utils/temperature'
import { cn } from '@/utils/cn'

/**
 * Temperature chip colored by the shared temperature scale. Rendering the
 * background as a translucent version of the same hex keeps the palette
 * coherent in both themes.
 */
export function TemperatureBadge({ celsius, unit = 'celsius', size = 'sm', className, showUnit = false }) {
  const color = temperatureColor(celsius)
  const sizes = {
    xs: 'h-[20px] px-1.5 text-[11px]',
    sm: 'h-[23px] px-2 text-[12px]',
    md: 'h-7 px-2.5 text-[13px]',
    lg: 'h-9 px-3 text-sm',
  }

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-md border font-semibold tabular-nums',
        sizes[size] ?? sizes.sm,
        className,
      )}
      style={{
        color,
        backgroundColor: `${color}1a`,
        borderColor: `${color}3d`,
      }}
    >
      {formatTemperature(celsius, unit)}
      {showUnit ? <span className="text-[10px] font-medium opacity-80">{temperatureUnitLetter(unit)}</span> : null}
    </span>
  )
}
