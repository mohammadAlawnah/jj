import { Link } from 'react-router-dom'
import { ArrowRight, Bell } from 'lucide-react'
import { sortAlerts } from '@/utils/alerts'
import { SectionCard } from '@/components/common/SectionCard'
import { EmptyState } from '@/components/common/EmptyState'
import { AlertCard } from '@/components/weather/AlertCard'

/** Compact active-alert feed for the Overview page. */
export function RecentAlerts({ alerts, limit = 5, loading = false }) {
  const active = sortAlerts(alerts.filter((alert) => alert.status !== 'resolved')).slice(0, limit)

  return (
    <SectionCard
      title="Recent alerts"
      description="Active advisories across monitored cities"
      icon={Bell}
      actions={
        <Link to="/alerts" className="btn btn-ghost h-7 px-2 text-[11.5px]">
          All alerts
          <ArrowRight size={12} />
        </Link>
      }
      bodyClassName={active.length && !loading ? 'px-5 py-2' : 'p-5'}
    >
      {loading ? (
        <div className="space-y-3 py-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="flex items-start gap-3">
              <div className="skeleton mt-1 size-2 rounded-full" />
              <div className="flex-1 space-y-2">
                <div className="skeleton h-3 w-3/4" />
                <div className="skeleton h-2.5 w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : active.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="No active alerts"
          description="All monitored cities are currently reporting normal conditions."
        />
      ) : (
        <div className="divide-y divide-line">
          {active.map((alert) => (
            <AlertCard key={alert.id} alert={alert} variant="row" />
          ))}
        </div>
      )}
    </SectionCard>
  )
}
