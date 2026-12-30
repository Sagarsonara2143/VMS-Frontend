import { DataTable, type DataColumn } from '@/shared/components/data-display/DataTable'
import { Pagination } from '@/shared/components/data-display/Pagination'
import { useState } from 'react'
import { Copy } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import type { Application } from '@/features/tenants/applications'
import { ApplicationReview } from '@/features/tenants/components/ApplicationReview'
import { APPLICATION_STATUS_FILTER_LABELS } from '@/features/tenants/constants/application.constants'
import type { useCompanyApplications } from '@/features/tenants/hooks/useCompanyApplications'
import { formatSubmittedDate, getBillingValidationLabel, getCompanyInitial } from '@/features/tenants/utils/applicationPresentation'
import { RowActionsMenu } from '@/shared/components/data-display/TableMenus'
import { cn } from '@/shared/utils/cn'
import { columns, exportCompanies, type Column } from '../companyDirectory'

const companyPath = (row: Application) => '/platform/companies/' + encodeURIComponent(row.id)
const colors = {
  active: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  pending: 'border-blue-200 bg-blue-50 text-blue-800',
  suspended: 'border-amber-200 bg-amber-50 text-amber-800',
  closed: 'border-slate-200 bg-slate-50 text-slate-600',
}

type Props = {
  directory: ReturnType<typeof useCompanyApplications>
  rows: Application[]
  selected: string[]
  select: (ids: string[]) => void
  billing: boolean
  navigate: (page: number) => void
}

function Pill({ label, tone }: { label: string; tone: keyof typeof colors }) {
  return (
    <span className={cn('inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium', colors[tone])}>
      <span className="size-1.5 rounded-full bg-current" />{label}
    </span>
  )
}

export function CompanyDirectory({ directory, rows, selected, select, billing, navigate }: Props) {
  const { page, query, busy, reviewId, toggleReview, submitDecision } = directory
  const openPage = useNavigate()
  const [feedback, setFeedback] = useState('')
  const pageSize = page?.page_size ?? 20
  const count = page?.totals && (query.status ? page.totals[query.status] : Object.values(page.totals).reduce((a, b) => a + b, 0))
  async function copy(value: string, label: string) {
    try {
      await navigator.clipboard.writeText(value)
      setFeedback(label + ' copied')
    } catch {
      setFeedback('Clipboard access unavailable.')
    }
  }

  const cells: Record<Column, DataColumn<Application>['render']> = {
    'Company code': (row) => (
      <button type="button" title={'Copy code ' + row.code} onClick={() => copy(row.code, 'Company code')}
        className="inline-flex max-w-36 items-center gap-1.5 rounded-md border bg-slate-50 px-2 py-1 font-mono text-xs hover:border-primary/40">
        <span className="truncate">{row.code}</span><Copy className="size-3 shrink-0 text-muted-foreground" />
      </button>
    ),
    Industry: (row) => row.industry || '—',
    Registered: (row) => <span className="text-slate-600 tabular-nums">{formatSubmittedDate(row.created_at)}</span>,
    'Billing status': (row) => <Pill label={getBillingValidationLabel(row.plan_valid)} tone={row.plan_valid ? 'active' : 'closed'} />,
    Status: (row) => <Pill label={APPLICATION_STATUS_FILTER_LABELS[row.status]} tone={row.status} />,
  }
  const fields: DataColumn<Application>[] = [
    {
      label: 'Company',
      render: (row) => (
        <Link to={companyPath(row)} state={{ application: row }} className="flex items-center gap-2.5 hover:text-primary">
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-slate-100 font-medium text-slate-700">{getCompanyInitial(row.name)}</span>
          <div className="min-w-0 [overflow-wrap:anywhere] @4xl:max-w-48">
            <strong className="block font-semibold hover:underline">{row.name}</strong>
            <small className="block text-xs text-slate-500">{[row.city, row.country].filter(Boolean).join(', ')}</small>
          </div>
        </Link>
      ),
    },
    ...columns.map(label => ({ label, render: cells[label] })),
    {
      label: 'Actions', align: 'right', hideMobileLabel: true,
      render: (row) => (
        <RowActionsMenu rowLabel={row.name} actions={[
          {
            label: reviewId === row.id ? 'Close management panel' : 'Manage company',
            disabled: busy,
            onSelect: () => toggleReview(row.id),
          },
          { label: 'Copy application ID', onSelect: () => void copy(row.id, 'Application ID') },
          { label: 'Export company CSV', onSelect: () => exportCompanies([row]) },
        ]} />
      ),
    },
  ]

  return (
    <>
      {feedback && (
        <button type="button" onClick={() => setFeedback('')} className="text-sm text-primary">
          <span role="status">{feedback}</span> · Dismiss
        </button>
      )}
      <DataTable label="Company directory" rows={rows} columns={fields} rowKey={(row) => row.id}
        onRowClick={(row) => openPage(companyPath(row), { state: { application: row } })}
        selection={{ ids: selected, change: select, rowLabel: (row) => row.name }}
        empty="No companies found."
        details={(row) => reviewId === row.id && (
          <ApplicationReview application={row} billing={billing} busy={busy}
            onRefresh={() => navigate(query.number)} onSubmitDecision={submitDecision} />
        )}
        footer={
          <Pagination label="Company pages" hideSinglePage currentPage={query.number} onPageChange={navigate} disabled={busy}
            hasPrevious={!!page?.previous} hasNext={!!page?.next}
            range={count === undefined ? undefined : { total: count, pageSize, rowCount: rows.length, itemLabel: 'companies' }} />
        }
      />
    </>
  )
}
