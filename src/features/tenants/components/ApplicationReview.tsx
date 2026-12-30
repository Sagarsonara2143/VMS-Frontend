import type { FormEvent } from 'react'
import { SubscriptionPanel } from '@/features/billing/Billing'
import { TextField } from '@/shared/components/forms/TextField'
import { Button } from '@/shared/components/ui/button'
import { actionFor } from '../applications'
import { fields } from '../applicationFields'
import type { Application, Decision } from '../types/application.types'
import { DECISION_LABELS, getBillingValidationLabel } from '../utils/applicationPresentation'

type ApplicationReviewProps = {
  application: Application
  billing: boolean
  busy: boolean
  onRefresh: () => void
  onSubmitDecision: (
    event: FormEvent<HTMLFormElement>,
    target: { id: string; action: Decision },
  ) => void
}

export function ApplicationReview({
  application,
  billing,
  busy,
  onRefresh,
  onSubmitDecision,
}: ApplicationReviewProps) {
  const action = actionFor(application)

  return (
    <div className="space-y-5 rounded-xl border border-border bg-card p-4 shadow-2xs sm:p-5">
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-foreground">Company information</h3>
        <dl className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
          {fields.map(([key, label]) => (
            <div key={key} className="min-w-0">
              <dt className="text-xs font-medium text-muted-foreground">{label}</dt>
              <dd className="mt-0.5 break-words text-sm text-foreground">
                {String(Reflect.get(application, key) ?? '') || '—'}
              </dd>
            </div>
          ))}
          <div>
            <dt className="text-xs font-medium text-muted-foreground">Date format</dt>
            <dd className="mt-0.5 text-sm text-foreground">
              {String(Reflect.get(application, 'date_format') ?? '') || '—'}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-muted-foreground">Billing validation</dt>
            <dd className="mt-0.5 text-sm text-foreground">
              {getBillingValidationLabel(application.plan_valid)}
            </dd>
          </div>
        </dl>
      </div>

      {billing && (
        <div className="space-y-2 border-t border-border pt-4">
          <h3 className="text-sm font-semibold text-foreground">Subscription & billing</h3>
          <SubscriptionPanel
            id={application.id}
            pending={application.status === 'pending'}
            refresh={onRefresh}
          />
        </div>
      )}

      {!action && !application.plan_valid && application.status !== 'closed' && (
        <p className="text-sm text-muted-foreground">
          A confirmed subscription activates a new company automatically.
        </p>
      )}

      {action && (
        <form
          onSubmit={(event) => onSubmitDecision(event, { id: application.id, action })}
          className="max-w-xl border-t border-border pt-4"
        >
          <fieldset disabled={busy} className="m-0 grid gap-4 border-0 p-0">
            <legend className="mb-1 text-sm font-semibold text-foreground">
              Company status action
            </legend>
            <TextField
              id={'reason-' + application.id}
              name="reason"
              label="Decision reason"
              maxLength={300}
              required
            />
            <Button
              type="submit"
              disabled={busy}
              className={
                action === 'suspend'
                  ? 'h-10 w-fit rounded-xl bg-destructive px-5 text-sm font-semibold text-destructive-foreground shadow-xs transition-all hover:bg-destructive/90'
                  : 'h-10 w-fit rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-xs transition-all hover:bg-[#084d42]'
              }
            >
              {DECISION_LABELS[action]}
            </Button>
          </fieldset>
        </form>
      )}
    </div>
  )
}
