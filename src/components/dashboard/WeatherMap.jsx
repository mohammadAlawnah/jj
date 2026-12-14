import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { MapContainer, Marker, Popup, TileLayer, Tooltip, ZoomControl, useMap } from 'react-leaflet'
import L from 'leaflet'
import { ArrowUpRight, Droplets, Wind } from 'lucide-react'
import { usePreferences } from '@/context/PreferencesContext'
import { config } from '@/config/appConfig'
import { useNow } from '@/hooks/useNow'
import { formatDecimal, formatRelativeTime, formatTemperature, temperatureUnitLetter } from '@/utils/format'
import { TEMPERATURE_LEGEND, temperatureColor } from '@/utils/temperature'
import { conditionLabel } from '@/utils/temperature'
import { WeatherIcon } from '@/components/weather/WeatherIcon'
import { cn } from '@/utils/cn'

const US_CENTER = [39.2, -96.5]

/**
 * Defers mounting Leaflet until the wrapper has a real box. Creating the map
 * against a zero-sized container projects every marker onto the same point and
 * skips tile loading; measuring first makes the first paint correct.
 */
function useMeasuredBox() {
  const ref = useRef(null)
  const [measured, setMeasured] = useState(false)

  useLayoutEffect(() => {
    const node = ref.current
    if (!node) return undefined
    const check = () => {
      const { width, height } = node.getBoundingClientRect()
      if (width > 0 && height > 0) setMeasured(true)
    }
    check()
    const observer = new ResizeObserver(check)
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  return [ref, measured]
}
const TILE_BASE = 'https://basemaps.cartocdn.com/rastertiles'

/** CARTO raster tiles need the workspace key; the key is client-visible by design. */
function tileUrl(style) {
  const base = `${TILE_BASE}/${style}/{z}/{x}/{y}{r}.png`
  return config.cartoApiKey ? `${base}?key=${encodeURIComponent(config.cartoApiKey)}` : base
}

/** Keeps Leaflet in sync with its responsive container and the sidebar width. */
function MapResizer() {
  const map = useMap()
  useEffect(() => {
    const container = map.getContainer()
    const observer = new ResizeObserver(() => map.invalidateSize({ animate: false }))
    observer.observe(container)
    return () => observer.disconnect()
  }, [map])
  return null
}

/**
 * Fly to a newly selected city without hijacking the initial US view. Focus is
 * opt-in per surface (the dedicated map page enables it; the overview keeps the
 * full-country view). The ref stores the last city id rather than "have I run
 * once", so StrictMode's double-invoked effects cannot trigger a spurious fly.
 */
function SelectedCityFocus({ reading, focus }) {
  const map = useMap()
  const lastCityId = useRef(reading?.cityId ?? null)

  useEffect(() => {
    if (!focus) return
    const nextCityId = reading?.cityId ?? null
    if (nextCityId === lastCityId.current) return
    lastCityId.current = nextCityId
    if (!reading) return
    map.flyTo([reading.lat, reading.lng], Math.max(map.getZoom(), 6), { duration: 0.7 })
  }, [map, reading, focus])

  return null
}

function TemperatureLegend({ unit }) {
  const stops = TEMPERATURE_LEGEND
  return (
    <div className="pointer-events-none absolute bottom-3 left-3 z-[500] rounded-lg border border-line bg-panel/90 px-2.5 py-2 shadow-[var(--shadow-pop)] backdrop-blur-sm">
      <p className="mb-1.5 text-[9.5px] font-semibold uppercase tracking-[0.1em] text-faint">Temperature</p>
      <div className="flex h-1.5 w-[150px] overflow-hidden rounded-full">
        {stops.map((stop) => (
          <span key={stop.label} className="flex-1" style={{ backgroundColor: stop.color }} />
        ))}
      </div>
      <div className="mt-1 flex w-[150px] justify-between font-mono text-[9.5px] text-faint">
        <span>≤ -5{unit === 'fahrenheit' ? '°F' : '°C'}</span>
        <span>15</span>
        <span>35+</span>
      </div>
      <div className="mt-1.5 flex items-center gap-1.5 border-t border-line pt-1.5 text-[9.5px] text-faint">
        <span className="size-2 rounded-full bg-accent" />
        click a marker for details
      </div>
    </div>
  )
}

function CityPopup({ reading, unit }) {
  const now = useNow(30000)
  const color = temperatureColor(reading.temperature)

  return (
    <div className="p-3.5">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-[13px] font-semibold text-ink">{reading.city}</p>
          <p className="text-[10.5px] text-faint">
            {reading.state} · {reading.stateCode}
          </p>
        </div>
        <span style={{ color }}>
          <WeatherIcon condition={reading.condition} size={18} />
        </span>
      </div>

      <div className="mt-2.5 flex items-end gap-1.5">
        <span className="metric-value text-[30px]" style={{ color }}>
          {formatTemperature(reading.temperature, unit)}
        </span>
        <span className="mb-1 text-[11px] font-medium text-faint">{temperatureUnitLetter(unit)}</span>
        <span className="mb-1 ml-auto text-[11px] text-muted">{conditionLabel(reading.condition)}</span>
      </div>

      <div className="mt-2.5 grid grid-cols-2 gap-1.5 border-t border-line pt-2.5 text-[11px]">
        <span className="flex items-center gap-1.5 text-muted">
          <Droplets size={11} className="text-cold" />
          {reading.humidity ?? '—'}%
        </span>
        <span className="flex items-center gap-1.5 text-muted">
          <Wind size={11} className="text-accent" />
          {reading.windSpeed === null ? '—' : `${formatDecimal(reading.windSpeed, 0)} mph`}
        </span>
      </div>

      <div className="mt-2.5 flex items-center justify-between gap-2">
        <span className="text-[10px] text-faint">{formatRelativeTime(reading.updatedAt, now)}</span>
        <Link
          to={`/forecast?city=${encodeURIComponent(reading.cityId)}`}
          className="inline-flex items-center gap-1 rounded-md bg-accent-soft px-1.5 py-0.5 text-[10.5px] font-semibold text-accent transition-colors hover:bg-accent/20"
        >
          Forecast
          <ArrowUpRight size={11} />
        </Link>
      </div>
    </div>
  )
}

/**
 * Interactive USA temperature map, shared by the Overview and the dedicated
 * Weather Map page. Markers are div icons colored by the shared scale; the
 * selected marker gets a ring and the map flies to it.
 */
export function WeatherMap({
  readings,
  selectedCityId,
  onSelectCity,
  className,
  height = '420px',
  showLegend = true,
  scrollWheelZoom = false,
  interactive = true,
  focusSelected = false,
  fill = false,
}) {
  const { theme, unit } = usePreferences()
  const [shellRef, measured] = useMeasuredBox()
  const selectedReading = readings.find((reading) => reading.cityId === selectedCityId) ?? null

  const icons = useMemo(() => {
    const map = new Map()
    readings.forEach((reading) => {
      const selected = reading.cityId === selectedCityId
      const size = selected ? 46 : 38
      const color = temperatureColor(reading.temperature)
      map.set(
        reading.cityId,
        L.divIcon({
          className: 'ws-marker-wrapper',
          html: `<div class="ws-marker${selected ? ' ws-marker--selected' : ''}" style="width:${size}px;height:${size}px;background:${color}">${formatTemperature(reading.temperature, unit)}</div>`,
          iconSize: [size, size],
          iconAnchor: [size / 2, size / 2],
          popupAnchor: [0, -size / 2],
        }),
      )
    })
    return map
  }, [readings, selectedCityId, unit])

  return (
    <div
      ref={shellRef}
      className={cn(
        'leaflet-wrapper relative overflow-hidden rounded-2xl border border-line bg-map-shell',
        fill && 'h-full min-h-[470px]',
        className,
      )}
      style={fill ? undefined : { height }}
    >
      {measured ? (
        <MapContainer
        center={US_CENTER}
        zoom={4}
        minZoom={3}
        maxZoom={9}
        className="absolute inset-0 z-0 h-full w-full"
        zoomControl={false}
        scrollWheelZoom={scrollWheelZoom}
        attributionControl
        dragging={interactive}
        doubleClickZoom={interactive}
      >
        <TileLayer
          key={theme}
          url={theme === 'light' ? tileUrl('light_all') : tileUrl('dark_all')}
          subdomains="abcd"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions" target="_blank" rel="noreferrer">CARTO</a>'
          maxZoom={19}
          detectRetina
        />
        <MapResizer />
        <SelectedCityFocus reading={selectedReading} focus={focusSelected} />
        <ZoomControl position="bottomright" />

        {readings.map((reading) => (
          <Marker
            key={reading.cityId}
            position={[reading.lat, reading.lng]}
            icon={icons.get(reading.cityId)}
            eventHandlers={{
              click: () => onSelectCity?.(reading.cityId),
            }}
            zIndexOffset={reading.cityId === selectedCityId ? 1000 : 0}
          >
            <Tooltip direction="top" offset={[0, -16]} opacity={1} className="ws-map-tooltip">
              {reading.city} · {formatTemperature(reading.temperature, unit)}
            </Tooltip>
            <Popup autoPan closeButton>
              <CityPopup reading={reading} unit={unit} />
            </Popup>
          </Marker>
        ))}
        </MapContainer>
      ) : (
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-[11px] text-faint">Preparing map…</span>
        </div>
      )}

      {showLegend ? <TemperatureLegend unit={unit} /> : null}
    </div>
  )
}
