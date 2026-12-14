/**
 * Pipeline status vocabulary shared by every monitoring surface. The backend
 * may return any of these; unknown values degrade to a neutral pill rather
 * than breaking the panel.
 */
export const STATUS_META = {
  operational: { tone: 'success', label: 'Operational' },
  healthy: { tone: 'success', label: 'Healthy' },
  active: { tone: 'success', label: 'Active' },
  running: { tone: 'success', label: 'Running' },
  degraded: { tone: 'warning', label: 'Degraded' },
  warning: { tone: 'warning', label: 'Warning' },
  idle: { tone: 'neutral', label: 'Idle' },
  unknown: { tone: 'neutral', label: 'Unknown' },
  failed: { tone: 'danger', label: 'Failed' },
  down: { tone: 'danger', label: 'Down' },
  offline: { tone: 'danger', label: 'Offline' },
}

export function statusMeta(status) {
  const normalized = String(status ?? 'unknown').toLowerCase()
  return STATUS_META[normalized] ?? { tone: 'neutral', label: normalized }
}

export function statusTone(status) {
  return statusMeta(status).tone
}
