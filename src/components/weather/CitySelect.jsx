import { MapPin } from 'lucide-react'
import { cn } from '@/utils/cn'

/** Native select styled for the dashboard — accessible and mobile friendly. */
export function CitySelect({ cities, value, onChange, id, ariaLabel = 'Select a city', className }) {
  return (
    <div className={cn('relative', className)}>
      <MapPin
        size={14}
        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-faint"
        aria-hidden="true"
      />
      <select
        id={id}
        aria-label={ariaLabel}
        className="select pl-8"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        {cities.map((city) => (
          <option key={city.id} value={city.id}>
            {city.name}, {city.stateCode}
          </option>
        ))}
      </select>
    </div>
  )
}
