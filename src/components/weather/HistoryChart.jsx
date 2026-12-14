import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { SectionCard } from '@/components/common/SectionCard'
import { ChartTooltip } from '@/components/dashboard/ChartTooltip'
import { useChartPalette } from '@/hooks/useChartPalette'
import { formatDate, formatDateTime, formatTime } from '@/utils/format'

/**
 * Config-driven history chart. One implementation covers temperature, humidity
 * and wind so axes, tooltips and theming stay consistent across the page.
 */
export function HistoryChart({
  points,
  dataKey,
  title,
  description,
  icon,
  color,
  range = '24h',
  formatter,
  valueSuffix,
  chartType = 'area',
  height = 220,
  actions,
}) {
  const palette = useChartPalette()
  const gradientId = `history-${dataKey}`
  const dense = points.length > 40

  const tickFormatter = (value) => {
    if (range === '24h' || range === '7d') return formatTime(value)
    return formatDate(value)
  }

  const ChartComponent = chartType === 'line' ? LineChart : AreaChart

  return (
    <SectionCard
      title={title}
      description={description}
      icon={icon}
      actions={actions}
      bodyClassName="px-2 pb-2 pt-4 sm:px-3"
    >
      <div style={{ height }} className="w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ChartComponent data={points} margin={{ top: 4, right: 16, bottom: 0, left: -8 }}>
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={color} stopOpacity={0.26} />
                <stop offset="100%" stopColor={color} stopOpacity={0.01} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke={palette.grid} strokeDasharray="3 4" vertical={false} />
            <XAxis
              dataKey="timestamp"
              tick={{ fill: palette.axis, fontSize: 10.5 }}
              tickLine={false}
              axisLine={{ stroke: palette.axisLine }}
              tickFormatter={tickFormatter}
              minTickGap={dense ? 36 : 24}
              interval="preserveStartEnd"
            />
            <YAxis
              tick={{ fill: palette.axis, fontSize: 10.5 }}
              tickLine={false}
              axisLine={false}
              width={44}
              tickFormatter={(value) => `${Math.round(value)}${valueSuffix ?? ''}`}
              domain={['auto', 'auto']}
            />
            <Tooltip
              cursor={{ stroke: palette.axisLine, strokeDasharray: '3 3' }}
              content={
                <ChartTooltip
                  heading={title}
                  labelFormatter={(label) => formatDateTime(label)}
                  formatter={(value, entry) =>
                    formatter ? formatter(value, entry) : `${Math.round(value)}${valueSuffix ?? ''}`
                  }
                />
              }
            />
            {chartType === 'line' ? (
              <Line
                type="monotone"
                dataKey={dataKey}
                name={title}
                stroke={color}
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4, strokeWidth: 0 }}
                isAnimationActive={false}
              />
            ) : (
              <Area
                type="monotone"
                dataKey={dataKey}
                name={title}
                stroke={color}
                strokeWidth={2}
                fill={`url(#${gradientId})`}
                activeDot={{ r: 4, strokeWidth: 0 }}
                dot={false}
                isAnimationActive={false}
              />
            )}
          </ChartComponent>
        </ResponsiveContainer>
      </div>
    </SectionCard>
  )
}
