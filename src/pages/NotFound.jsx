import { Link } from 'react-router-dom'
import { Compass, Home, Map } from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl py-8 sm:py-16">
      <PageHeader title="Page not found" description="The route you requested does not exist in this workspace." />
      <div className="card mt-5 p-8 text-center">
        <span className="mx-auto flex size-12 items-center justify-center rounded-xl border border-line bg-elevated text-faint">
          <Compass size={22} strokeWidth={1.6} />
        </span>
        <p className="mt-4 font-mono text-[26px] font-semibold tracking-[-0.03em] text-ink">404</p>
        <p className="mx-auto mt-1.5 max-w-sm text-[12.5px] leading-relaxed text-muted">
          It may have been moved, or the link may be incomplete. Every dashboard surface is reachable from the sidebar.
        </p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
          <Link to="/" className="btn btn-accent h-9 text-[12.5px]">
            <Home size={13} />
            Back to overview
          </Link>
          <Link to="/map" className="btn h-9 text-[12.5px]">
            <Map size={13} />
            Open weather map
          </Link>
        </div>
      </div>
    </div>
  )
}
