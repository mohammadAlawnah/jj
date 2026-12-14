import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CornerDownLeft, MapPin, Search, X } from 'lucide-react'
import { useAppData } from '@/context/AppDataContext'
import { useCitySearch } from '@/hooks/useCitySearch'
import { useDismiss } from '@/hooks/useDismiss'
import { usePreferences } from '@/context/PreferencesContext'
import { formatTemperature } from '@/utils/format'
import { TemperatureBadge } from './TemperatureBadge'
import { cn } from '@/utils/cn'

/**
 * Global city search. Navigates to the Forecast page with `?city=`, which is
 * the deep-dive view for a location. Surfaces that manage their own selection
 * (the map page) disable navigation and handle `onSelect` instead.
 * Keyboard: type to filter, ↑/↓ to move, Enter to open, Escape to close.
 */
export function CitySearch({
  className,
  onSelect,
  navigateOnSelect = true,
  autoFocus = false,
  inputId = 'global-city-search',
}) {
  const navigate = useNavigate()
  const { cities, readings } = useAppData()
  const { unit } = usePreferences()
  const { query, setQuery, results, reset } = useCitySearch(cities)
  const [open, setOpen] = useState(false)
  const [highlight, setHighlight] = useState(0)
  const [trackedQuery, setTrackedQuery] = useState(query)
  const containerRef = useRef(null)
  const inputRef = useRef(null)

  const suggestions = query.trim() ? results : cities.slice(0, 5)
  const readingByCity = new Map(readings.map((reading) => [reading.cityId, reading]))

  useDismiss(containerRef, () => setOpen(false), open)

  // Reset the keyboard cursor as soon as the query changes — derived during
  // render so the first result is never highlighted with a stale index.
  if (trackedQuery !== query) {
    setTrackedQuery(query)
    setHighlight(0)
  }

  useEffect(() => {
    if (autoFocus) inputRef.current?.focus()
  }, [autoFocus])

  const selectCity = (city) => {
    if (!city) return
    reset()
    setOpen(false)
    inputRef.current?.blur()
    onSelect?.(city)
    if (navigateOnSelect) navigate(`/forecast?city=${encodeURIComponent(city.id)}`)
  }

  const handleKeyDown = (event) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setOpen(true)
      setHighlight((previous) => Math.min(previous + 1, Math.max(0, suggestions.length - 1)))
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setHighlight((previous) => Math.max(previous - 1, 0))
    } else if (event.key === 'Enter') {
      event.preventDefault()
      selectCity(suggestions[highlight])
    } else if (event.key === 'Escape') {
      setOpen(false)
      inputRef.current?.blur()
    }
  }

  return (
    <div ref={containerRef} className={cn('relative w-full', className)}>
      <label htmlFor={inputId} className="sr-only">
        Search monitored cities
      </label>
      <Search
        size={15}
        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-faint"
        aria-hidden="true"
      />
      <input
        ref={inputRef}
        id={inputId}
        type="text"
        role="combobox"
        aria-expanded={open}
        aria-controls={`${inputId}-listbox`}
        aria-autocomplete="list"
        autoComplete="off"
        placeholder="Search cities or states…"
        className="input h-9 pl-9 pr-8 text-[13px]"
        value={query}
        onChange={(event) => {
          setQuery(event.target.value)
          setOpen(true)
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={handleKeyDown}
      />
      {query ? (
        <button
          type="button"
          aria-label="Clear search"
          className="absolute right-1.5 top-1/2 flex size-6 -translate-y-1/2 items-center justify-center rounded-md text-faint hover:bg-elevated hover:text-ink"
          onClick={() => {
            reset()
            inputRef.current?.focus()
          }}
        >
          <X size={13} />
        </button>
      ) : null}

      {open ? (
        <div className="absolute left-0 right-0 top-[calc(100%+6px)] z-50 overflow-hidden rounded-xl border border-line bg-panel shadow-[var(--shadow-pop)]">
          <div className="flex items-center justify-between px-3 py-2">
            <span className="label-caps">{query.trim() ? 'Matches' : 'Monitored cities'}</span>
            <span className="text-[10.5px] text-faint">{query.trim() ? results.length : cities.length}</span>
          </div>
          <div className="divider" />
          {suggestions.length === 0 ? (
            <p className="px-3 py-6 text-center text-[13px] text-muted">
              No monitored city matches “{query.trim()}”.
            </p>
          ) : (
            <ul id={`${inputId}-listbox`} role="listbox" className="max-h-[300px] overflow-y-auto p-1.5">
              {suggestions.map((city, index) => {
                const reading = readingByCity.get(city.id)
                return (
                  <li key={city.id} role="option" aria-selected={index === highlight}>
                    <button
                      type="button"
                      onMouseEnter={() => setHighlight(index)}
                      onClick={() => selectCity(city)}
                      className={cn(
                        'flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors',
                        index === highlight ? 'bg-elevated' : 'hover:bg-elevated',
                      )}
                    >
                      <span className="flex size-7 shrink-0 items-center justify-center rounded-md border border-line bg-card text-faint">
                        <MapPin size={13} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[13px] font-medium text-ink">{city.name}</span>
                        <span className="block truncate text-[11.5px] text-faint">{city.state}</span>
                      </span>
                      {reading ? (
                        <TemperatureBadge celsius={reading.temperature} unit={unit} size="xs" />
                      ) : (
                        <span className="font-mono text-[11px] text-faint">{city.stateCode}</span>
                      )}
                      {index === highlight ? <CornerDownLeft size={12} className="shrink-0 text-faint" /> : null}
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
          <div className="flex items-center justify-between border-t border-line px-3 py-2 text-[10.5px] text-faint">
            <span className="flex items-center gap-1.5">
              <kbd className="rounded border border-line bg-card px-1 py-0.5 font-mono text-[9.5px]">↑↓</kbd>
              navigate
            </span>
            <span className="flex items-center gap-1.5">
              <kbd className="rounded border border-line bg-card px-1 py-0.5 font-mono text-[9.5px]">↵</kbd>
              open forecast
            </span>
            <span className="sm:hidden">
              {formatTemperature(readingByCity.get(suggestions[highlight]?.id)?.temperature, unit)}
            </span>
          </div>
        </div>
      ) : null}
    </div>
  )
}
