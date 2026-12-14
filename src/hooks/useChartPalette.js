import { useMemo } from 'react'
import { usePreferences } from '@/context/PreferencesContext'
import { getChartPalette } from '@/utils/chartTheme'

/** Resolved chart colors for the active theme. */
export function useChartPalette() {
  const { theme } = usePreferences()
  return useMemo(() => getChartPalette(theme), [theme])
}
