import { Fragment, type FormEvent } from 'react'
import { ArrowRight, CheckCircle2, Clock, X } from 'lucide-react'
import { StatusBadge } from '@/shared/components/data-display/StatusBadge'
import { Button } from '@/shared/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/shared/components/ui/table'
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
  return (
    <div className="hidden md:block">
      <Table>
        <TableHeader className="bg-muted/40">
          <TableRow className="hover:bg-muted/40">
            <TableHead className="px-6 py-3.5 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              Company
            </TableHead>
            <TableHead className="px-4 py-3.5 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              Submitted
            </TableHead>
            <TableHead className="px-4 py-3.5 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              Status
            </TableHead>
            {canManage && (
              <TableHead className="px-4 py-3.5 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                Billing
              </TableHead>
            )}
            {canManage && (
              <TableHead className="px-6 py-3.5 text-right text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                Action
              </TableHead>
            )}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => {
            const expanded = reviewId === row.id
            const colSpan = canManage ? 5 : 3

            return (
              <Fragment key={row.id}>
                <TableRow className={cn('transition-colors', expanded && 'bg-muted/30')}>
                  <TableCell className="px-6 py-4 whitespace-normal">
                    <div className="flex items-center gap-3">
                      <span
                        aria-hidden="true"
                        className="grid size-9 shrink-0 place-items-center rounded-xl bg-accent text-sm font-semibold text-accent-foreground ring-1 ring-primary/10"
                      >
                        {getCompanyInitial(row.name)}
                      </span>
                      <div className="min-w-0">
                        <strong className="block truncate font-semibold text-foreground">
                          {row.name}
                        </strong>
                        <small className="block truncate font-mono text-xs text-muted-foreground">
                          {row.code}
                        </small>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="px-4 py-4 text-muted-foreground tabular-nums">
                    {formatSubmittedDate(row.created_at)}
                  </TableCell>
                  <TableCell className="px-4 py-4">
                    <StatusBadge tone={row.status} label={getStatusLabel(row.status)} />
                  </TableCell>
                  {canManage && (
                    <TableCell className="px-4 py-4">
                      <span
                        className={cn(
                          'inline-flex items-center gap-1.5 text-xs font-medium',
                          row.plan_valid ? 'text-success' : 'text-muted-foreground',
                        )}
                      >
                        {row.plan_valid ? (
                          <CheckCircle2 aria-hidden="true" className="size-3.5" />
                        ) : (
                          <Clock aria-hidden="true" className="size-3.5" />
                        )}
                        {getBillingValidationLabel(row.plan_valid)}
                      </span>
                    </TableCell>
                  )}
                  {canManage && (
                    <TableCell className="px-6 py-4 text-right">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        aria-expanded={onOpenDetails ? undefined : expanded}
                        onClick={() => (onOpenDetails ? onOpenDetails(row) : onToggleReview(row.id))}
                        className={cn(
                          'h-9 gap-2 rounded-xl px-4 py-2 text-xs font-semibold shadow-2xs transition-all',
                          expanded
                            ? 'border-border bg-muted text-foreground hover:bg-muted/80'
                            : 'border-primary/20 bg-accent/45 text-primary hover:border-primary hover:bg-primary hover:text-primary-foreground',
                        )}
                      >
                        {expanded ? 'Close' : 'Review'}
                        {expanded ? (
                          <X aria-hidden="true" className="size-3.5" />
                        ) : (
                          <ArrowRight aria-hidden="true" className="size-3.5" />
                        )}
                      </Button>
                    </TableCell>
                  )}
                </TableRow>

                {!canManage && row.status === 'pending' && (
                  <TableRow className="hover:bg-transparent">
                    <TableCell colSpan={colSpan} className="px-6 pt-0 pb-4 text-sm text-muted-foreground whitespace-normal">
                      Pending payment. Use the link in your registration email.
                    </TableCell>
                  </TableRow>
                )}

                {canManage && expanded && (
                  <TableRow className="bg-muted/20 hover:bg-muted/20">
                    <TableCell colSpan={colSpan} className="p-4 whitespace-normal sm:p-5">
                      <ApplicationReview
                        application={row}
                        billing={billing}
                        busy={busy}
                        onRefresh={onRefresh}
                        onSubmitDecision={onSubmitDecision}
                      />
                    </TableCell>
                  </TableRow>
                )}
              </Fragment>
            )
          })}
        </TableBody>
      </Table>
    </div>
  )
}
