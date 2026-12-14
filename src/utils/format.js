/**
 * Formatting helpers. Every temperature that reaches the screen goes through
 * `formatTemperature` so the unit preference in Settings applies everywhere.
 */

export function toDisplayTemperature(celsius, unit = 'celsius') {
  if (celsius === null || celsius === undefined || Number.isNaN(Number(celsius))) return null
  return unit === 'fahrenheit' ? (Number(celsius) * 9) / 5 + 32 : Number(celsius)
}

export function formatTemperature(celsius, unit = 'celsius', { withUnit = false } = {}) {
  const value = toDisplayTemperature(celsius, unit)
  if (value === null) return '—'
  const rounded = Math.round(value)
  if (!withUnit) return `${rounded}°`
  return `${rounded}°${unit === 'fahrenheit' ? 'F' : 'C'}`
}

export function temperatureUnitLabel(unit = 'celsius') {
  return unit === 'fahrenheit' ? '°F' : '°C'
}

/** Unit letter for places where the value already carries the degree glyph. */
export function temperatureUnitLetter(unit = 'celsius') {
  return unit === 'fahrenheit' ? 'F' : 'C'
}

const numberFormatterCache = new Map()

function numberFormatter(options) {
  const key = JSON.stringify(options)
  if (!numberFormatterCache.has(key)) {
    numberFormatterCache.set(key, new Intl.NumberFormat('en-US', options))
  }
  return numberFormatterCache.get(key)
}

export function formatNumber(value, options = {}) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return '—'
  return numberFormatter(options).format(Number(value))
}

export function formatCompact(value) {
  return formatNumber(value, { notation: 'compact', maximumFractionDigits: 1 })
}

export function formatPercent(value, { alreadyPercent = true, digits = 1 } = {}) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return '—'
  const normalized = alreadyPercent ? Number(value) : Number(value) * 100
  return `${formatNumber(normalized, { maximumFractionDigits: digits })}%`
}

export function formatDecimal(value, digits = 1) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return '—'
  return formatNumber(value, { minimumFractionDigits: digits, maximumFractionDigits: digits })
}

export function formatDuration(ms) {
  if (ms === null || ms === undefined || Number.isNaN(Number(ms))) return '—'
  const milliseconds = Number(ms)
  if (milliseconds < 1000) return `${Math.round(milliseconds)} ms`
  if (milliseconds < 60000) return `${(milliseconds / 1000).toFixed(milliseconds < 10000 ? 2 : 1)} s`
  const minutes = Math.floor(milliseconds / 60000)
  const seconds = Math.round((milliseconds % 60000) / 1000)
  return `${minutes}m ${seconds}s`
}

export function formatLatency(ms) {
  if (ms === null || ms === undefined) return '—'
  return `${formatNumber(ms, { maximumFractionDigits: ms < 10 ? 1 : 0 })} ms`
}

export function formatBytes(bytes) {
  if (!bytes && bytes !== 0) return '—'
  const units = ['B', 'KB', 'MB', 'GB', 'TB']
  let value = Number(bytes)
  let index = 0
  while (value >= 1024 && index < units.length - 1) {
    value /= 1024
    index += 1
  }
  return `${value.toFixed(value >= 100 ? 0 : 1)} ${units[index]}`
}

export function parseDate(value) {
  if (!value) return null
  const date = value instanceof Date ? value : new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}

export function formatTime(value, options = {}) {
  const date = parseDate(value)
  if (!date) return '—'
  return new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    ...options,
  }).format(date)
}

export function formatDate(value, options = {}) {
  const date = parseDate(value)
  if (!date) return '—'
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    ...options,
  }).format(date)
}

export function formatDateTime(value) {
  const date = parseDate(value)
  if (!date) return '—'
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date)
}

export function formatRelativeTime(value, now = Date.now()) {
  const date = parseDate(value)
  if (!date) return '—'
  const deltaSeconds = Math.round((date.getTime() - now) / 1000)
  const absolute = Math.abs(deltaSeconds)

  if (absolute < 10) return 'just now'
  if (absolute < 60) return `${absolute}s ago`
  if (absolute < 3600) return `${Math.round(absolute / 60)}m ago`
  if (absolute < 86400) return `${Math.round(absolute / 3600)}h ago`
  if (absolute < 604800) return `${Math.round(absolute / 86400)}d ago`

  return formatDate(date)
}

export function formatShortTimestamp(value) {
  const date = parseDate(value)
  if (!date) return '—'
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date)
}

export function formatClock(seconds) {
  const total = Math.max(0, Math.floor(seconds))
  const minutes = Math.floor(total / 60)
  const rest = total % 60
  return `${minutes}:${String(rest).padStart(2, '0')}`
}
