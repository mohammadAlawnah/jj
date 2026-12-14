import { Link } from 'react-router-dom'
import { Check, CloudSun, Database, Moon, Palette, RotateCcw, Server, SlidersHorizontal, Sun, Thermometer } from 'lucide-react'
import { usePreferences } from '@/context/PreferencesContext'
import { useAppData } from '@/context/AppDataContext'
import { PageHeader } from '@/components/common/PageHeader'
import { SectionCard } from '@/components/common/SectionCard'
import { CitySelect } from '@/components/weather/CitySelect'
import { Pill } from '@/components/common/Pill'
import { config, isMockMode } from '@/config/appConfig'
import { formatTemperature, temperatureUnitLabel } from '@/utils/format'
import { cn } from '@/utils/cn'

const REFRESH_OPTIONS = [
  { value: 0, label: 'Paused — manual refresh only' },
  { value: 15, label: 'Every 15 seconds' },
  { value: 30, label: 'Every 30 seconds' },
  { value: 60, label: 'Every 60 seconds' },
  { value: 120, label: 'Every 2 minutes' },
  { value: 300, label: 'Every 5 minutes' },
]

const ENV_VARS = [
  { key: 'VITE_API_BASE_URL', value: config.apiBaseUrl, note: 'FastAPI base URL (no trailing slash)' },
  { key: 'VITE_USE_MOCK_DATA', value: String(isMockMode), note: 'true → local mock provider' },
  { key: 'VITE_API_TIMEOUT_MS', value: String(config.timeoutMs), note: 'Axios request timeout' },
  { key: 'VITE_REFRESH_INTERVAL_MS', value: String(config.refreshIntervalMs), note: 'default auto-refresh cadence' },
]

function OptionCard({ selected, onSelect, title, description, icon: Icon, preview }) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={cn(
        'relative flex w-full items-start gap-3 rounded-xl border p-3.5 text-left transition-colors',
        selected ? 'border-accent-line bg-accent-soft' : 'border-line bg-card hover:border-line-strong',
      )}
    >
      <span
        className={cn(
          'mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg',
          selected ? 'bg-accent text-[#04101d]' : 'bg-elevated text-muted',
        )}
      >
        <Icon size={15} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2">
          <span className="text-[13px] font-medium text-ink">{title}</span>
          {selected ? <Check size={13} className="text-accent" /> : null}
        </span>
        <span className="mt-0.5 block text-[11.5px] leading-relaxed text-faint">{description}</span>
        {preview ? <span className="mt-2 block">{preview}</span> : null}
      </span>
    </button>
  )
}

export default function Settings() {
  const {
    theme,
    unit,
    refreshSeconds,
    defaultCityId,
    setPreference,
    resetPreferences,
  } = usePreferences()
  const { cities } = useAppData()

  const isDefault =
    theme === 'dark' && unit === 'celsius' && refreshSeconds === 60 && defaultCityId === config.defaultCityId

  const cityValue = cities.some((city) => city.id === defaultCityId) ? defaultCityId : cities[0]?.id ?? ''

  return (
    <div className="space-y-4 sm:space-y-5">
      <PageHeader
        title="Settings"
        description="Workspace preferences are stored in this browser and apply immediately across every page."
        meta={<Pill tone="neutral">local preferences</Pill>}
      />

      <div className="grid gap-4 xl:grid-cols-2">
        <SectionCard
          title="Appearance"
          description="Theme controls surface, border and chart palettes"
          icon={Palette}
          bodyClassName="p-4"
        >
          <div className="space-y-2.5">
            <OptionCard
              selected={theme === 'dark'}
              onSelect={() => setPreference('theme', 'dark')}
              title="Dark"
              description="Primary palette · #0B1120 canvas with #151F32 cards"
              icon={Moon}
              preview={
                <span className="flex h-8 items-center gap-1.5 rounded-md border border-line bg-[#0B1120] px-2">
                  <span className="size-1.5 rounded-full bg-[#38BDF8]" />
                  <span className="h-1 w-10 rounded-full bg-[#263449]" />
                  <span className="ml-auto h-3 w-6 rounded bg-[#151F32]" />
                </span>
              }
            />
            <OptionCard
              selected={theme === 'light'}
              onSelect={() => setPreference('theme', 'light')}
              title="Light"
              description="High-contrast daylight palette for bright rooms and printing"
              icon={Sun}
              preview={
                <span className="flex h-8 items-center gap-1.5 rounded-md border border-line bg-[#F3F6FB] px-2">
                  <span className="size-1.5 rounded-full bg-[#0EA5E9]" />
                  <span className="h-1 w-10 rounded-full bg-[#DDE5F0]" />
                  <span className="ml-auto h-3 w-6 rounded bg-white" />
                </span>
              }
            />
          </div>
        </SectionCard>

        <SectionCard
          title="Temperature units"
          description="Conversions are applied on render — stored API values stay in Celsius"
          icon={Thermometer}
          bodyClassName="p-4"
        >
          <div className="grid grid-cols-2 gap-2.5">
            <OptionCard
              selected={unit === 'celsius'}
              onSelect={() => setPreference('unit', 'celsius')}
              title="Celsius"
              description={`Example ${formatTemperature(21, 'celsius', { withUnit: true })}`}
              icon={CloudSun}
            />
            <OptionCard
              selected={unit === 'fahrenheit'}
              onSelect={() => setPreference('unit', 'fahrenheit')}
              title="Fahrenheit"
              description={`Example ${formatTemperature(21, 'fahrenheit', { withUnit: true })}`}
              icon={Sun}
            />
          </div>
          <div className="mt-3 rounded-lg border border-line bg-canvas/40 px-3 py-2.5 text-[11px] leading-relaxed text-faint">
            Charts, map markers, badges and summary cards use <span className="text-muted">{temperatureUnitLabel(unit)}</span>{' '}
            immediately. The canonical API contract remains metric (°C, mph, hPa, km).
          </div>
        </SectionCard>

        <SectionCard
          title="Data preferences"
          description="Default location and refresh cadence"
          icon={SlidersHorizontal}
          bodyClassName="p-4"
        >
          <div className="space-y-4">
            <div>
              <label htmlFor="default-city" className="label-caps mb-1.5 block">
                Default city
              </label>
              <CitySelect
                id="default-city"
                cities={cities}
                value={cityValue}
                onChange={(value) => setPreference('defaultCityId', value)}
                ariaLabel="Default city"
              />
              <p className="mt-1.5 text-[10.5px] text-faint">
                Used when the Overview or Forecast page opens without a selected city.
              </p>
            </div>

            <div>
              <label htmlFor="refresh-interval" className="label-caps mb-1.5 block">
                Auto-refresh
              </label>
              <select
                id="refresh-interval"
                className="select"
                value={refreshSeconds}
                onChange={(event) => setPreference('refreshSeconds', Number(event.target.value))}
              >
                {REFRESH_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <p className="mt-1.5 text-[10.5px] text-faint">
                Applies to readings, alerts and monitoring telemetry. Refreshing is silent — the UI keeps showing the
                last successful dataset.
              </p>
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-line pt-3">
              <div>
                <p className="text-[12px] font-medium text-ink">Reset workspace preferences</p>
                <p className="text-[10.5px] text-faint">Restores dark theme, Celsius, 60s refresh and the default city.</p>
              </div>
              <button
                type="button"
                onClick={resetPreferences}
                disabled={isDefault}
                className="btn h-8 shrink-0 text-[11.5px]"
              >
                <RotateCcw size={12} />
                Reset
              </button>
            </div>
          </div>
        </SectionCard>

        <SectionCard
          title="Data source & integration"
          description="Read-only view of the active frontend configuration"
          icon={Database}
          bodyClassName="p-4"
          actions={<Pill tone={isMockMode ? 'warning' : 'success'} dot>{isMockMode ? 'Demo mode' : 'Live API'}</Pill>}
        >
          <div className="flex items-center gap-2.5 rounded-xl border border-line bg-canvas/40 px-3 py-2.5">
            <span className={cn('flex size-8 items-center justify-center rounded-lg', isMockMode ? 'bg-warning-soft text-warning' : 'bg-success-soft text-success')}>
              <Server size={15} />
            </span>
            <div className="min-w-0">
              <p className="truncate text-[12px] font-medium text-ink">
                {isMockMode ? 'Local mock provider' : 'FastAPI backend'}
              </p>
              <p className="truncate font-mono text-[10px] text-faint">
                {isMockMode ? 'config.useMockData = true' : config.apiBaseUrl}
              </p>
            </div>
          </div>

          <div className="mt-3 overflow-hidden rounded-xl border border-line">
            <table className="w-full">
              <thead>
                <tr className="border-b border-line bg-canvas/40 text-left">
                  <th className="px-3 py-2 text-[9.5px] font-semibold uppercase tracking-[0.08em] text-faint">Variable</th>
                  <th className="px-3 py-2 text-[9.5px] font-semibold uppercase tracking-[0.08em] text-faint">Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {ENV_VARS.map((variable) => (
                  <tr key={variable.key}>
                    <td className="px-3 py-2 align-top">
                      <p className="font-mono text-[10px] text-muted">{variable.key}</p>
                      <p className="mt-0.5 text-[9.5px] text-faint">{variable.note}</p>
                    </td>
                    <td className="px-3 py-2 align-top">
                      <p className="break-all font-mono text-[10px] text-accent">{variable.value}</p>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="mt-3 text-[10.5px] leading-relaxed text-faint">
            Edit <code className="font-mono text-muted">.env</code> (see{' '}
            <code className="font-mono text-muted">.env.example</code>) and restart the dev server to switch modes.
            Endpoint paths live in <code className="font-mono text-muted">src/api/endpoints.js</code>.
          </p>
        </SectionCard>
      </div>

      <SectionCard title="About this build" bodyClassName="p-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-accent text-[#04101d]">
              <CloudSun size={20} />
            </span>
            <div>
              <p className="text-[13px] font-semibold text-ink">WeatherSense v{config.appVersion}</p>
              <p className="text-[11px] text-faint">React · Vite · Tailwind · Leaflet · Recharts · Axios</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <Pill tone="neutral">20 US cities</Pill>
            <Pill tone="neutral">frontend only</Pill>
            <Link to="/monitoring" className="btn btn-ghost h-7 px-2 text-[11.5px] text-accent">
              Pipeline contract
            </Link>
          </div>
        </div>
        <p className="mt-3 border-t border-line pt-3 text-[10.5px] leading-relaxed text-faint">
          The backend is a separate FastAPI service. This build never fabricates predictions: forecast values are
          rendered exactly as the API returns them, and every demonstration surface is labelled.
        </p>
      </SectionCard>
    </div>
  )
}
