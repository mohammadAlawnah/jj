import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { usePreferences } from '@/context/PreferencesContext'
import { useChartPalette } from '@/hooks/useChartPalette'
import { formatPercent, formatTemperature, temperatureUnitLabel } from '@/utils/format'
import { conditionColor } from '@/utils/chartTheme'
import { conditionLabel, temperatureColor } from '@/utils/temperature'
import { SectionCard } from '@/components/common/SectionCard'
import { EmptyState } from '@/components/common/EmptyState'

function TemperatureTooltip({ active, payload, unit, theme }) {
  if (!active || !payload?.length) return null
  const row = payload[0].payload
  return (
    <div className="min-w-[180px] rounded-lg border border-line bg-panel px-3 py-2.5 shadow-[var(--shadow-pop)]">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[12px] font-medium text-ink">{row.city}</p>
        <span className="font-mono text-[10px] text-faint">{row.stateCode}</span>
      </div>
      <p className="mt-0.5 text-[16px] font-semibold tabular-nums" style={{ color: temperatureColor(row.temperature) }}>
        {formatTemperature(row.temperature, unit, { withUnit: true })}
      </p>
      <div className="mt-1.5 space-y-0.5 border-t border-line pt-1.5 text-[11px] text-muted">
        <p className="flex items-center justify-between gap-4">
          <span>Condition</span>
          <span className="flex items-center gap-1.5 font-medium text-ink">
            <span
              className="size-1.5 rounded-full"
              style={{ backgroundColor: conditionColor(theme, row.condition) }}
            />
            {conditionLabel(row.condition)}
          </span>
        </p>
        <p className="flex items-center justify-between gap-4">
          <span>Humidity</span>
          <span className="font-mono font-medium text-ink">{formatPercent(row.humidity)}</span>
        </p>
      </div>
    </div>
  )
}

/**
 * Horizontal temperature comparison across all monitored cities. A horizontal
 * bar chart keeps 20 readable labels without rotating text 45°.
 */
export function TemperatureChart({ readings, loading = false }) {
  const { unit, theme } = usePreferences()
  const palette = useChartPalette()

  const data = [...readings]
    .sort((a, b) => b.temperature - a.temperature)
    .map((reading) => ({
      city: reading.city,
      stateCode: reading.stateCode,
      temperature: reading.temperature,
      condition: reading.condition,
      humidity: reading.humidity,
    }))

  const height = Math.max(240, data.length * 25 + 40)

  return (
    <SectionCard
      title="Temperature overview"
      description={`Current readings across ${data.length || 20} monitored cities · ${temperatureUnitLabel(unit)}`}
      actions={<span className="hidden text-[10.5px] text-faint sm:inline">Sorted warmest → coldest</span>}
    >
      {loading ? (
        <div className="space-y-2.5">
          {Array.from({ length: 8 }).map((_, index) => (
            <div key={index} className="flex items-center gap-3">
              <div className="skeleton h-2.5 w-24 shrink-0" />
              <div className="skeleton h-3 flex-1" style={{ maxWidth: `${90 - index * 6}%` }} />
            </div>
          ))}
        </div>
      ) : data.length === 0 ? (
        <EmptyState title="No readings available" description="The API returned no current weather records." />
      ) : (
        <div style={{ height }} className="-ml-2 w-[calc(100%+8px)]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} layout="vertical" margin={{ top: 4, right: 16, bottom: 4, left: 4 }} barCategoryGap="34%">
              <CartesianGrid horizontal={false} stroke={palette.grid} strokeDasharray="3 4" />
              <XAxis
                type="number"
                tick={{ fill: palette.axis, fontSize: 10.5 }}
                tickLine={false}
                axisLine={{ stroke: palette.axisLine }}
                tickFormatter={(value) => `${Math.round(value)}°`}
                domain={['dataMin - 4', 'dataMax + 4']}
              />
              <YAxis
                type="category"
                dataKey="city"
                width={104}
                tick={{ fill: palette.muted, fontSize: 11 }}
                tickLine={false}
                axisLine={false}
                interval={0}
              />
              <Tooltip
                cursor={{ fill: palette.track }}
                content={<TemperatureTooltip unit={unit} theme={theme} />}
              />
              <Bar dataKey="temperature" name="Temperature" radius={[0, 4, 4, 0]} isAnimationActive={false}>
                {data.map((entry) => (
                  <Cell key={entry.city} fill={temperatureColor(entry.temperature)} fillOpacity={0.85} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </SectionCard>
  )
}
