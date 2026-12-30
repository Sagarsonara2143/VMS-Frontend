import { ApplicationFilters } from './components/ApplicationFilters'
import { ApplicationMobileCard } from './components/ApplicationMobileCard'
import { ApplicationPagination } from './components/ApplicationPagination'
import { ApplicationStats } from './components/ApplicationStats'
import { ApplicationTable } from './components/ApplicationTable'
import { useCompanyApplications } from './hooks/useCompanyApplications'
import type { StatusFilter } from './types/application.types'

export function CompanyApplications({ platform = false, billing = false }: { platform?: boolean; billing?: boolean }) {
  const { page, query, reviewId, message, busy, failed, isLoading, load, toggleReview, submitDecision } =
    useCompanyApplications(platform)
  const changeStatus = (status: StatusFilter) => load(1, query.search, status)
  const actions = {
    busy,
    billing,
    canManage: page?.can_manage ?? false,
    onRefresh: () => load(query.number),
    onToggleReview: toggleReview,
    onSubmitDecision: submitDecision,
  }

  return (
    <section className="space-y-4">
      {!platform && <h2 className="text-xl font-semibold">Company applications</h2>}
      {page?.can_manage && page.totals && (
        <ApplicationStats totals={page.totals} activeStatus={query.status} busy={busy}
          isLoading={isLoading} onSelect={changeStatus} />
      )}
      <ApplicationFilters search={query.search} status={query.status} busy={busy} isLoading={isLoading}
        onSearch={(search) => load(1, search)} onStatusChange={changeStatus}
        onRefresh={actions.onRefresh} onClear={() => load(1, '', '')} />
      {failed && <p role="alert">{failed}</p>}
      {message && <p role="status">{message}</p>}
      {isLoading && <p role="status">Loading applications…</p>}
      {page && (
        <>
          {page.results.length === 0 && <p>No applications found.</p>}
          <ApplicationTable rows={page.results} reviewId={reviewId} {...actions} />
          <div className="space-y-3 md:hidden">
            {page.results.map((row) => (
              <ApplicationMobileCard key={row.id} application={row} expanded={reviewId === row.id} {...actions} />
            ))}
          </div>
          <ApplicationPagination currentPage={query.number} hasPrevious={!!page.previous}
            hasNext={!!page.next} disabled={busy} onPageChange={(number) => load(number)} />
        </>
      )}
    </section>
  )
}
