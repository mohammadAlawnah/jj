import { useState } from 'react'
import { Info, X } from 'lucide-react'
import { isMockMode } from '@/config/appConfig'

const DISMISS_KEY = 'weathersense.demoNoticeDismissed'

/**
 * Persistently labelled demonstration mode. The notice can be dismissed for the
 * session, but the Topbar "Demo data" pill always remains so a viewer can never
 * mistake generated numbers for live telemetry.
 */
export function DemoDataNotice() {
  const [dismissed, setDismissed] = useState(() => {
    try {
      return sessionStorage.getItem(DISMISS_KEY) === '1'
    } catch {
      return false
    }
  })

  if (!isMockMode || dismissed) return null

  const dismiss = () => {
    setDismissed(true)
    try {
      sessionStorage.setItem(DISMISS_KEY, '1')
    } catch {
      /* ignore */
    }
  }

  return (
    <div className="flex items-start gap-3 rounded-xl border border-accent/25 bg-accent-soft px-4 py-3">
      <span className="mt-0.5 text-accent" aria-hidden="true">
        <Info size={16} />
      </span>
      <div className="min-w-0 flex-1 text-[13px] leading-relaxed">
        <span className="font-medium text-ink">Demonstration data.</span>{' '}
        <span className="text-muted">
          Weather readings, alerts and pipeline metrics are generated locally by the mock provider. Set{' '}
          <code className="rounded bg-canvas/60 px-1 py-0.5 font-mono text-[11.5px] text-accent">
            VITE_USE_MOCK_DATA=false
          </code>{' '}
          to read from the FastAPI backend.
        </span>
      </div>
      <button
        type="button"
        onClick={dismiss}
        aria-label="Dismiss demonstration notice"
        className="btn btn-ghost btn-icon -mr-1 -mt-1 size-7 shrink-0"
      >
        <X size={14} />
      </button>
    </div>
  )
}
