import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ChartTooltip } from '@/components/dashboard/ChartTooltip'
import { useChartPalette } from '@/hooks/useChartPalette'
import { formatNumber, formatTime } from '@/utils/format'

/**
 * Compact time-series chart for pipeline telemetry. Y axis is optional so the
 * same component covers latency, throughput and record counts.
 */
export function MonitoringChart({
  data,
  color,
  title,
  unitLabel,
  height = 150,
  formatter,
  showAxes = true,
}) {
  const palette = useChartPalette()
  const gradientId = `monitor-${title.replace(/[^a-z0-9]/gi, '-').toLowerCase()}`

  if (!data || data.length === 0) {
    return (
      <div
        className="flex items-center justify-center rounded-lg border border-dashed border-line text-[11px] text-faint"
        style={{ height }}
      >
        No series returned by the monitoring API
      </div>
    )
  }

  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 6, right: 8, bottom: 0, left: showAxes ? -18 : 0 }}>
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.25} />
              <stop offset="100%" stopColor={color} stopOpacity={0.01} />
            </linearGradient>
          </defs>
          {showAxes ? (
            <>
              <CartesianGrid stroke={palette.grid} strokeDasharray="3 4" vertical={false} />
              <XAxis
                dataKey="timestamp"
                tick={{ fill: palette.axis, fontSize: 9.5 }}
                tickLine={false}
                axisLine={{ stroke: palette.axisLine }}
                tickFormatter={(value) => (value ? formatTime(value) : '')}
                minTickGap={30}
              />
              <YAxis
                tick={{ fill: palette.axis, fontSize: 9.5 }}
                tickLine={false}
                axisLine={false}
                width={44}
                tickFormatter={(value) => formatNumber(value, { notation: 'compact', maximumFractionDigits: 1 })}
              />
            </>
          ) : null}
          <Tooltip
            cursor={{ stroke: palette.axisLine, strokeDasharray: '3 3' }}
            content={
              <ChartTooltip
                heading={title}
                labelFormatter={(label) => (label ? formatTime(label) : '')}
                formatter={(value) => (formatter ? formatter(value) : `${formatNumber(value)}${unitLabel ? ` ${unitLabel}` : ''}`)}
              />
            }
          />
          <Area
            type="monotone"
            dataKey="value"
            name={title}
            stroke={color}
            strokeWidth={1.8}
            fill={`url(#${gradientId})`}
            dot={false}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
