import { DataTable, type DataColumn } from '@/shared/components/data-display/DataTable'
import { type FormEvent } from 'react'
import { ArrowRight, CheckCircle2, Clock, X } from 'lucide-react'
import { StatusBadge } from '@/shared/components/data-display/StatusBadge'
import { Button } from '@/shared/components/ui/button'
import { cn } from '@/shared/utils/cn'
import type { Application, Decision } from '../types/application.types'
import {
  formatSubmittedDate,
  getBillingValidationLabel,
  getCompanyInitial,
  getStatusLabel,
} from '../utils/applicationPresentation'
import { ApplicationReview } from './ApplicationReview'

type ApplicationTableProps = {
  rows: Application[]
  canManage: boolean
  billing: boolean
  reviewId: string
  busy: boolean
  onOpenDetails?: (application: Application) => void
  onToggleReview: (id: string) => void
  onRefresh: () => void
  onSubmitDecision: (
    event: FormEvent<HTMLFormElement>,
    target: { id: string; action: Decision },
  ) => void
}

export function ApplicationTable({
  rows,
  canManage,
  billing,
  reviewId,
  busy,
  onOpenDetails,
  onToggleReview,
  onRefresh,
  onSubmitDecision,
}: ApplicationTableProps) {
  const columns: DataColumn<Application>[] = [
    {
      label: 'Company',
      render: (row) => (
        <div className="flex items-center gap-3">
          <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full bg-accent font-semibold text-primary">
            {getCompanyInitial(row.name)}
          </span>
          <div className="min-w-0">
            <strong className="block font-semibold">{row.name}</strong>
            <small className="font-mono text-xs text-muted-foreground">{row.code}</small>
          </div>
        </div>
      ),
    },
    { label: 'Submitted', render: (row) => formatSubmittedDate(row.created_at) },
    { label: 'Status', render: (row) => <StatusBadge tone={row.status} label={getStatusLabel(row.status)} /> },
  ]
  if (canManage) {
    columns.push({
      label: 'Billing',
      render: (row) => (
        <span className={cn('inline-flex items-center gap-1.5 text-xs font-medium', row.plan_valid ? 'text-success' : 'text-muted-foreground')}>
          {row.plan_valid ? <CheckCircle2 className="size-4" /> : <Clock className="size-4" />}
          {getBillingValidationLabel(row.plan_valid)}
        </span>
      ),
    }, {
      label: 'Action', align: 'right', hideMobileLabel: true,
      render: (row) => (
        <Button type="button" variant="outline" size="sm" disabled={busy}
          aria-expanded={onOpenDetails ? undefined : reviewId === row.id}
          onClick={() => onOpenDetails ? onOpenDetails(row) : onToggleReview(row.id)}>
          {reviewId === row.id ? <>Close<X /></> : <>Review<ArrowRight /></>}
        </Button>
      ),
    })
  }

  return (
    <DataTable label="Company applications" columns={columns} rows={rows} rowKey={(row) => row.id}
      empty="No applications found."
      details={(row) => {
        if (!canManage) return row.status === 'pending' && 'Pending payment. Use the link in your registration email.'
        return reviewId === row.id && (
          <ApplicationReview application={row} billing={billing} busy={busy}
            onRefresh={onRefresh} onSubmitDecision={onSubmitDecision} />
        )
      }}
    />
  )
}
