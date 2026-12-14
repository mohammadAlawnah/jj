/**
 * Chart palette. Recharts needs concrete color values (CSS variables inside SVG
 * work inconsistently across renderers), so the palette is resolved per theme
 * and passed down by `useChartPalette`.
 */

const PALETTES = {
  dark: {
    grid: 'rgba(148, 163, 184, 0.14)',
    axis: '#7c8ca6',
    axisLine: 'rgba(148, 163, 184, 0.2)',
    accent: '#38bdf8',
    accentSoft: 'rgba(56, 189, 248, 0.14)',
    warm: '#f97316',
    cold: '#60a5fa',
    success: '#22c55e',
    warning: '#facc15',
    danger: '#ef4444',
    ink: '#e8eef9',
    muted: '#93a4c0',
    tooltipBg: '#131d2e',
    tooltipBorder: '#2b3a52',
    track: 'rgba(148, 163, 184, 0.16)',
    conditions: {
      clear: '#facc15',
      'partly-cloudy': '#38bdf8',
      cloudy: '#94a3b8',
      overcast: '#94a3b8',
      rain: '#60a5fa',
      drizzle: '#7dd3fc',
      thunderstorm: '#f97316',
      snow: '#bae6fd',
      fog: '#a8b3c4',
      windy: '#2dd4bf',
      haze: '#c4b5fd',
    },
  },
  light: {
    grid: 'rgba(15, 27, 45, 0.08)',
    axis: '#61708a',
    axisLine: 'rgba(15, 27, 45, 0.12)',
    accent: '#0284c7',
    accentSoft: 'rgba(2, 132, 199, 0.12)',
    warm: '#ea580c',
    cold: '#2563eb',
    success: '#16a34a',
    warning: '#ca8a04',
    danger: '#dc2626',
    ink: '#0f1b2d',
    muted: '#5a6b85',
    tooltipBg: '#ffffff',
    tooltipBorder: '#dbe3ef',
    track: 'rgba(15, 27, 45, 0.08)',
    conditions: {
      clear: '#d97706',
      'partly-cloudy': '#0284c7',
      cloudy: '#64748b',
      overcast: '#64748b',
      rain: '#2563eb',
      drizzle: '#0ea5e9',
      thunderstorm: '#ea580c',
      snow: '#38bdf8',
      fog: '#7c8ca6',
      windy: '#0d9488',
      haze: '#7c3aed',
    },
  },
}

export function getChartPalette(mode) {
  return PALETTES[mode] ?? PALETTES.dark
}

export function conditionColor(mode, conditionKey) {
  const palette = getChartPalette(mode)
  return palette.conditions[conditionKey] ?? palette.accent
}
