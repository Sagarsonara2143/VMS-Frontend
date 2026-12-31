import { PageHeader } from '@/shared/components/PageHeader'
import { ApplicationFilters } from './components/ApplicationFilters'
import { Pagination } from '@/shared/components/data-display/Pagination'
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
      {!platform && <PageHeader title="Company applications" description="Track your company registrations and onboarding status." />}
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
          <ApplicationTable rows={page.results} reviewId={reviewId} {...actions} />
          <Pagination label="Application pages" currentPage={query.number} hasPrevious={!!page.previous}
            hasNext={!!page.next} disabled={busy} onPageChange={(number) => load(number)} />
        </>
      )}
    </section>
  )
}
