/** Shared severity metadata for alerts across pages, badges and notifications. */

export const ALERT_SEVERITIES = ['critical', 'high', 'medium', 'low']

export const SEVERITY_META = {
  critical: {
    label: 'Critical',
    order: 0,
    className: 'text-danger bg-danger-soft border-danger/30',
    color: 'var(--danger)',
    dot: 'bg-danger',
  },
  high: {
    label: 'High',
    order: 1,
    className: 'text-warm bg-warm-soft border-warm/30',
    color: 'var(--warm)',
    dot: 'bg-warm',
  },
  medium: {
    label: 'Medium',
    order: 2,
    className: 'text-warning bg-warning-soft border-warning/30',
    color: 'var(--warning)',
    dot: 'bg-warning',
  },
  low: {
    label: 'Low',
    order: 3,
    className: 'text-accent bg-accent-soft border-accent/30',
    color: 'var(--accent)',
    dot: 'bg-accent',
  },
}

export const ALERT_STATUSES = ['active', 'monitoring', 'resolved']

export const STATUS_META = {
  active: { label: 'Active', className: 'text-danger bg-danger-soft border-danger/25' },
  monitoring: { label: 'Monitoring', className: 'text-warning bg-warning-soft border-warning/25' },
  resolved: { label: 'Resolved', className: 'text-success bg-success-soft border-success/25' },
}

export function severityMeta(severity) {
  return SEVERITY_META[String(severity ?? '').toLowerCase()] ?? SEVERITY_META.low
}

export function statusMeta(status) {
  return STATUS_META[String(status ?? '').toLowerCase()] ?? STATUS_META.active
}

export function sortAlerts(alerts) {
  return [...alerts].sort((a, b) => {
    const severityDelta =
      severityMeta(a.severity).order - severityMeta(b.severity).order
    if (severityDelta !== 0) return severityDelta
    return new Date(b.issuedAt).getTime() - new Date(a.issuedAt).getTime()
  })
}
