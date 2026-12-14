import { useMemo } from 'react'
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { usePreferences } from '@/context/PreferencesContext'
import { conditionColor } from '@/utils/chartTheme'
import { conditionLabel, normalizeConditionKey } from '@/utils/temperature'
import { formatNumber } from '@/utils/format'
import { ChartTooltip } from './ChartTooltip'
import { SectionCard } from '@/components/common/SectionCard'
import { EmptyState } from '@/components/common/EmptyState'
import { CloudSun } from 'lucide-react'

/** Distribution of current conditions across the monitored city set. */
export function WeatherDistribution({ readings, loading = false }) {
  const { theme } = usePreferences()

  const data = useMemo(() => {
    const counts = readings.reduce((accumulator, reading) => {
      const key = normalizeConditionKey(reading.condition)
      accumulator[key] = (accumulator[key] ?? 0) + 1
      return accumulator
    }, {})
    return Object.entries(counts)
      .map(([key, count]) => ({
        key,
        name: conditionLabel(key),
        value: count,
        color: conditionColor(theme, key),
      }))
      .sort((a, b) => b.value - a.value)
  }, [readings, theme])

  const total = readings.length

  return (
    <SectionCard title="Weather conditions" description="Current distribution" icon={CloudSun}>
      {loading ? (
        <div className="flex items-center gap-5">
          <div className="skeleton size-[150px] shrink-0 rounded-full" />
          <div className="flex-1 space-y-2.5">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="skeleton h-3 w-full" />
            ))}
          </div>
        </div>
      ) : total === 0 ? (
        <EmptyState title="No conditions reported" description="Current readings are unavailable." />
      ) : (
        <div>
          <div className="relative mx-auto h-[168px] w-full max-w-[230px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={56}
                  outerRadius={78}
                  paddingAngle={2}
                  cornerRadius={4}
                  stroke="none"
                  isAnimationActive={false}
                >
                  {data.map((entry) => (
                    <Cell key={entry.key} fill={entry.color} fillOpacity={0.88} />
                  ))}
                </Pie>
                <Tooltip
                  content={
                    <ChartTooltip
                      heading="Conditions"
                      formatter={(value) => `${value} ${value === 1 ? 'city' : 'cities'} · ${Math.round((value / total) * 100)}%`}
                    />
                  }
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="metric-value text-[27px] text-ink">{formatNumber(total)}</span>
              <span className="text-[10.5px] uppercase tracking-[0.08em] text-faint">cities</span>
            </div>
          </div>

          <ul className="mt-4 space-y-1.5">
            {data.map((entry) => (
              <li key={entry.key} className="flex items-center gap-2.5 text-[12px]">
                <span className="size-2 shrink-0 rounded-full" style={{ backgroundColor: entry.color }} />
                <span className="min-w-0 flex-1 truncate text-muted">{entry.name}</span>
                <span className="font-mono text-[11px] text-faint">{Math.round((entry.value / total) * 100)}%</span>
                <span className="w-5 text-right font-mono text-[11.5px] font-medium text-ink">{entry.value}</span>
              </li>
            ))}
          </ul>

          <p className="mt-3 border-t border-line pt-2.5 text-[10.5px] text-faint">
            Palette aligned with the map temperature scale.
          </p>
        </div>
      )}
    </SectionCard>
  )
}
