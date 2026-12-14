import { useMemo } from 'react'
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { usePreferences } from '@/context/PreferencesContext'
import { useChartPalette } from '@/hooks/useChartPalette'
import { formatTemperature, formatTime } from '@/utils/format'
import { SectionCard } from '@/components/common/SectionCard'
import { EmptyState } from '@/components/common/EmptyState'
import { TrendingUp } from 'lucide-react'

function ForecastTooltip({ active, payload, label, unit, palette }) {
  if (!active || !payload?.length) return null
  const row = payload[0]?.payload
  if (!row) return null

  return (
    <div className="min-w-[168px] rounded-lg border border-line bg-panel px-3 py-2.5 shadow-[var(--shadow-pop)]">
      <p className="text-[11px] font-medium text-ink">{row.fullLabel ?? label}</p>
      <div className="mt-1.5 space-y-1">
        {row.actual !== null && row.actual !== undefined ? (
          <p className="flex items-center justify-between gap-4 text-[11.5px]">
            <span className="flex items-center gap-1.5 text-muted">
              <span className="size-1.5 rounded-full" style={{ backgroundColor: palette.accent }} />
              Measured
            </span>
            <span className="font-mono font-medium text-ink">{formatTemperature(row.actual, unit, { withUnit: true })}</span>
          </p>
        ) : null}
        {row.predicted !== null && row.predicted !== undefined ? (
          <p className="flex items-center justify-between gap-4 text-[11.5px]">
            <span className="flex items-center gap-1.5 text-muted">
              <span className="size-1.5 rounded-full" style={{ backgroundColor: palette.warm }} />
              Predicted
            </span>
            <span className="font-mono font-medium text-ink">
              {formatTemperature(row.predicted, unit, { withUnit: true })}
            </span>
          </p>
        ) : null}
      </div>
      {row.confidence !== null && row.confidence !== undefined ? (
        <p className="mt-1.5 border-t border-line pt-1.5 text-[10.5px] text-faint">
          Confidence {Math.round(row.confidence * 100)}%
        </p>
      ) : null}
    </div>
  )
}

/**
 * Actual vs predicted temperature. The solid line is measured history, the
 * dashed line is the model output, the reference line marks "now". Predictions
 * are never extrapolated in the browser — if the backend returns nothing, the
 * chart says so.
 */
export function ForecastChart({ forecast }) {
  const { unit } = usePreferences()
  const palette = useChartPalette()

  const { data, nowLabel } = useMemo(() => {
    if (!forecast) return { data: [], nowLabel: null }
    const actuals = forecast.actualHistory ?? []
    const predictions = forecast.predictions ?? []

    const rows = actuals.map((point) => ({
      label: formatTime(point.timestamp),
      fullLabel: formatTime(point.timestamp),
      actual: point.temperature,
      predicted: null,
      confidence: null,
    }))

    if (rows.length && predictions.length) {
      // Anchor the prediction line to the last measured value so the two series
      // visually connect at the "now" reference.
      rows[rows.length - 1].predicted = rows[rows.length - 1].actual
      rows[rows.length - 1].confidence = null
    }

    predictions.forEach((prediction) => {
      rows.push({
        label: `+${prediction.horizonHours}h`,
        fullLabel: prediction.predictedAt
          ? `${prediction.predictedAt ? formatTime(prediction.predictedAt) : ''} · +${prediction.horizonHours}h`
          : `+${prediction.horizonHours}h`,
        actual: null,
        predicted: prediction.temperature,
        confidence: prediction.confidence,
      })
    })

    return {
      data: rows,
      nowLabel: rows.length ? rows[actuals.length - 1]?.label ?? null : null,
    }
  }, [forecast])

  const hasData = data.some((row) => row.actual !== null || row.predicted !== null)

  return (
    <SectionCard
      title="Actual vs predicted temperature"
      description="Measured hourly history followed by the backend model's 1–3 hour forecast"
      icon={TrendingUp}
      actions={
        <div className="flex items-center gap-3 text-[10.5px] text-muted">
          <span className="flex items-center gap-1.5">
            <span className="h-[2px] w-4 rounded-full" style={{ backgroundColor: palette.accent }} />
            Measured
          </span>
          <span className="flex items-center gap-1.5">
            <span
              className="h-[2px] w-4 rounded-full"
              style={{ backgroundImage: `repeating-linear-gradient(90deg, ${palette.warm} 0 3px, transparent 3px 5px)` }}
            />
            Predicted
          </span>
        </div>
      }
    >
      {!hasData ? (
        <EmptyState
          icon={TrendingUp}
          title="No forecast series returned"
          description="The backend has not provided measured history or predictions for this city."
          className="py-14"
        />
      ) : (
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 8, right: 12, bottom: 0, left: -12 }}>
              <CartesianGrid stroke={palette.grid} strokeDasharray="3 4" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fill: palette.axis, fontSize: 10.5 }}
                tickLine={false}
                axisLine={{ stroke: palette.axisLine }}
                interval="preserveStartEnd"
                minTickGap={24}
              />
              <YAxis
                tick={{ fill: palette.axis, fontSize: 10.5 }}
                tickLine={false}
                axisLine={false}
                width={46}
                domain={['dataMin - 2', 'dataMax + 2']}
                tickFormatter={(value) => `${Math.round(value)}°`}
              />
              <Tooltip content={<ForecastTooltip unit={unit} palette={palette} />} />
              {nowLabel ? (
                <ReferenceLine
                  x={nowLabel}
                  stroke={palette.muted}
                  strokeDasharray="2 4"
                  label={{ value: 'now', position: 'insideTopRight', fill: palette.axis, fontSize: 9.5 }}
                />
              ) : null}
              <Line
                type="monotone"
                dataKey="actual"
                name="Measured"
                stroke={palette.accent}
                strokeWidth={2}
                dot={{ r: 3, fill: palette.accent, strokeWidth: 0 }}
                activeDot={{ r: 4 }}
                connectNulls={false}
                isAnimationActive={false}
              />
              <Line
                type="monotone"
                dataKey="predicted"
                name="Predicted"
                stroke={palette.warm}
                strokeWidth={2}
                strokeDasharray="5 4"
                dot={{ r: 3.5, fill: palette.warm, strokeWidth: 0 }}
                activeDot={{ r: 4.5 }}
                connectNulls={false}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </SectionCard>
  )
}
