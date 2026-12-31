import { CopyChip } from '@/shared/components/data-display/CopyChip'
import { DataTable, type DataColumn } from '@/shared/components/data-display/DataTable'
import { Pagination } from '@/shared/components/data-display/Pagination'
import { Eye } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import type { Application } from '@/features/tenants/applications'
import { APPLICATION_STATUS_FILTER_LABELS } from '@/features/tenants/constants/application.constants'
import type { useCompanyApplications } from '@/features/tenants/hooks/useCompanyApplications'
import { formatSubmittedDate, getBillingValidationLabel, getCompanyInitial } from '@/features/tenants/utils/applicationPresentation'
import { Button } from '@/shared/components/ui/button'
import { StatusBadge } from '@/shared/components/data-display/StatusBadge'
import { columns, type Column } from '../companyDirectory'

const companyPath = (row: Application) => '/platform/companies/' + encodeURIComponent(row.id)
type Props = {
  directory: ReturnType<typeof useCompanyApplications>
  rows: Application[]
  selected: string[]
  select: (ids: string[]) => void
  navigate: (page: number) => void
}

export function CompanyDirectory({ directory, rows, selected, select, navigate }: Props) {
  const { page, query, busy } = directory
  const openPage = useNavigate()
  const pageSize = page?.page_size ?? 20
  const count = page?.totals && (query.status ? page.totals[query.status] : Object.values(page.totals).reduce((a, b) => a + b, 0))
  const cells: Record<Column, DataColumn<Application>['render']> = {
    'Company code': (row) => (
      <CopyChip value={row.code} label="company code" className="max-w-36" />
    ),
    Industry: (row) => row.industry || '—',
    Registered: (row) => <span className="text-slate-600 tabular-nums">{formatSubmittedDate(row.created_at)}</span>,
    'Billing status': (row) => <StatusBadge label={getBillingValidationLabel(row.plan_valid)} tone={row.plan_valid ? 'active' : 'closed'} />,
    Status: (row) => <StatusBadge label={APPLICATION_STATUS_FILTER_LABELS[row.status]} tone={row.status} />,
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
        <Button asChild type="button" size="icon-sm" variant="outline">
          <Link to={companyPath(row)} state={{ application: row }}
            aria-label={'View ' + row.name} title="View company details">
            <Eye aria-hidden="true" />
          </Link>
        </Button>
      ),
    },
  ]

  return (
      <DataTable label="Company directory" rows={rows} columns={fields} rowKey={(row) => row.id}
        onRowClick={(row) => openPage(companyPath(row), { state: { application: row } })}
        selection={{ ids: selected, change: select, rowLabel: (row) => row.name }}
        empty="No companies found."
        footer={
          <Pagination label="Company pages" hideSinglePage currentPage={query.number} onPageChange={navigate} disabled={busy}
            hasPrevious={!!page?.previous} hasNext={!!page?.next}
            range={count === undefined ? undefined : { total: count, pageSize, rowCount: rows.length, itemLabel: 'companies' }} />
        }
      />
  )
}
