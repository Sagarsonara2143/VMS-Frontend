import type { FormEvent } from 'react'
import { ArrowRight, X } from 'lucide-react'
import { StatusBadge } from '@/shared/components/data-display/StatusBadge'
import { Button } from '@/shared/components/ui/button'
import type { Application, Decision } from '../types/application.types'
import {
  formatSubmittedDate,
  getBillingValidationLabel,
  getCompanyInitial,
  getStatusLabel,
} from '../utils/applicationPresentation'
import { ApplicationReview } from './ApplicationReview'

type ApplicationMobileCardProps = {
  application: Application
  canManage: boolean
  billing: boolean
  expanded: boolean
  busy: boolean
  onOpenDetails?: (application: Application) => void
  onToggleReview: (id: string) => void
  onRefresh: () => void
  onSubmitDecision: (
    event: FormEvent<HTMLFormElement>,
    target: { id: string; action: Decision },
  ) => void
}

export function ApplicationMobileCard({
  application,
  canManage,
  billing,
  expanded,
  busy,
  onOpenDetails,
  onToggleReview,
  onRefresh,
  onSubmitDecision,
}: ApplicationMobileCardProps) {
  return (
    <article className="space-y-3 border-t border-border p-4 md:hidden">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span
            aria-hidden="true"
            className="grid size-9 shrink-0 place-items-center rounded-xl bg-accent text-sm font-semibold text-accent-foreground ring-1 ring-primary/10"
          >
            {getCompanyInitial(application.name)}
          </span>
          <div className="min-w-0">
            <strong className="block truncate text-sm font-semibold text-foreground">
              {application.name}
            </strong>
            <small className="block truncate font-mono text-xs text-muted-foreground">
              {application.code}
            </small>
          </div>
        </div>
        <StatusBadge
          tone={application.status}
          label={getStatusLabel(application.status)}
          className="shrink-0"
        />
      </div>

      <dl className="grid grid-cols-2 gap-2 text-xs">
        <div>
          <dt className="text-muted-foreground">Submitted</dt>
          <dd className="mt-0.5 font-medium text-foreground tabular-nums">
            {formatSubmittedDate(application.created_at)}
          </dd>
        </div>
        {canManage && (
          <div>
            <dt className="text-muted-foreground">Billing</dt>
            <dd className="mt-0.5 font-medium text-foreground">
              {getBillingValidationLabel(application.plan_valid)}
            </dd>
          </div>
        )}
      </dl>

      {!canManage && application.status === 'pending' && (
        <p className="text-xs text-muted-foreground">
          Pending payment. Use the link in your registration email.
        </p>
      )}

      {canManage && (
        <Button
          type="button"
          variant={expanded ? 'secondary' : 'outline'}
          size="sm"
          aria-expanded={onOpenDetails ? undefined : expanded}
          onClick={() => (onOpenDetails ? onOpenDetails(application) : onToggleReview(application.id))}
          className="h-10 w-full justify-center gap-2 rounded-xl border-primary/25 bg-accent/45 px-4 py-2 font-semibold text-primary shadow-2xs transition-all hover:border-primary hover:bg-primary hover:text-primary-foreground"
        >
          {expanded ? 'Close review' : 'Review application'}
          {expanded ? (
            <X aria-hidden="true" className="size-4" />
          ) : (
            <ArrowRight aria-hidden="true" className="size-4" />
          )}
        </Button>
      )}

      {canManage && expanded && (
        <ApplicationReview
          application={application}
          billing={billing}
          busy={busy}
          onRefresh={onRefresh}
          onSubmitDecision={onSubmitDecision}
        />
      )}
    </article>
  )
}
