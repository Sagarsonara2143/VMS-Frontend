import { useEffect, useRef, useState, type FormEvent } from 'react'
import { AlertCircle, ArrowLeft, Building2, CheckCircle2, Clock } from 'lucide-react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { SubscriptionPanel } from '@/features/billing/Billing'
import { fields } from '@/features/tenants/applicationFields'
import { actionFor, decide, listApplications } from '@/features/tenants/applications'
import { DECISION_LABELS } from '@/features/tenants/constants/application.constants'
import type { Application, Decision } from '@/features/tenants/types/application.types'
import {
  formatSubmittedDate,
  getBillingValidationLabel,
  getCompanyInitial,
  getStatusLabel,
} from '@/features/tenants/utils/applicationPresentation'
import { StatusBadge } from '@/shared/components/data-display/StatusBadge'
import { TextField } from '@/shared/components/forms/TextField'
import { Alert, AlertDescription } from '@/shared/components/ui/alert'
import { Button } from '@/shared/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card'
import { Skeleton } from '@/shared/components/ui/skeleton'
import { ApiError, validationMessage } from '@/shared/services/api/client'
import { cn } from '@/shared/utils/cn'

const MAX_LOOKUP_PAGES = 10

function DetailsSkeleton() {
  return (
    <div className="space-y-6" role="status" aria-label="Loading company details">
      <div className="flex items-center gap-4">
        <Skeleton className="size-14 rounded-2xl" />
        <div className="space-y-2">
          <Skeleton className="h-7 w-56" />
          <Skeleton className="h-4 w-32" />
        </div>
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Skeleton className="h-80 rounded-2xl lg:col-span-2" />
        <Skeleton className="h-80 rounded-2xl" />
      </div>
    </div>
  )
}

export function CompanyDetailsPage() {
  const { companyId = '' } = useParams<{ companyId: string }>()
  const location = useLocation()
  const { canManageBilling } = useAuth()
  const initialApp = (location.state as { application?: Application } | null)?.application
  const matchedInitial = initialApp && initialApp.id === companyId ? initialApp : null

  const [application, setApplication] = useState<Application | null>(matchedInitial)
  const [error, setError] = useState('')
  const [missingRecord, setMissingRecord] = useState(false)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')
  const [refreshTick, setRefreshTick] = useState(0)
  const writeRef = useRef<AbortController | null>(null)

  const notFound = !companyId || missingRecord
  const loading = Boolean(companyId) && !application && !error && !missingRecord

  useEffect(() => {
    if (!companyId || (matchedInitial && refreshTick === 0)) return

    const controller = new AbortController()

    async function findApplication() {
      for (let pageNumber = 1; pageNumber <= MAX_LOOKUP_PAGES; pageNumber++) {
        const page = await listApplications(pageNumber, '', controller.signal, '')
        if (controller.signal.aborted) return
        if (!page.can_manage) {
          setError('Platform access changed. Sign in again.')
          return
        }
        const match = page.results.find((item) => item.id === companyId)
        if (match) {
          setApplication(match)
          return
        }
        if (!page.next) break
      }
      if (!controller.signal.aborted) setMissingRecord(true)
    }

    findApplication().catch((cause) => {
      if (controller.signal.aborted) return
      const reference =
        cause instanceof ApiError && cause.requestId ? ' Reference ' + cause.requestId : ''
      setError(
        (cause instanceof ApiError && cause.status === 503
          ? 'The directory service is unavailable. Check the database setup or retry.'
          : 'We couldn’t load this company’s details. Check your connection and retry.') +
          reference,
      )
    })

    return () => {
      controller.abort()
      writeRef.current?.abort()
    }
  }, [companyId, matchedInitial, refreshTick])

  function retryLoad() {
    setError('')
    setMissingRecord(false)
    setApplication(null)
    setRefreshTick((t) => t + 1)
  }

  async function submitDecision(event: FormEvent<HTMLFormElement>, action: Decision) {
    event.preventDefault()
    if (busy || !application) return
    const reason = String(new FormData(event.currentTarget).get('reason') ?? '').trim()
    const controller = new AbortController()
    writeRef.current = controller
    setBusy(true)
    setNotice('')

    try {
      const updated = await decide(application.id, action, reason, controller.signal)
      if (controller.signal.aborted) return
      setApplication((prev) => (prev ? { ...prev, ...updated } : updated))
      setNotice(`${updated.name} · ${updated.status}`)
    } catch (cause) {
      if (controller.signal.aborted) return
      const status = cause instanceof ApiError ? cause.status : 0
      setNotice(
        validationMessage(cause) ||
          (status === 409
            ? 'Check the plan, administrator and current status.'
            : status === 400
              ? 'Check all fields, including the company code and time zone.'
              : status === 429
                ? 'Too many requests. Try again later.'
                : 'Change not confirmed. Refresh before retrying.'),
      )
    } finally {
      if (!controller.signal.aborted) setBusy(false)
    }
  }

  const action = application ? actionFor(application) : null

  return (
    <div className="space-y-6">
      <div>
        <Button
          asChild
          variant="outline"
          size="sm"
          className="h-10 gap-2 rounded-xl border-border bg-background px-4 py-2 text-xs font-semibold text-foreground shadow-2xs hover:border-primary/35 hover:bg-accent/40 hover:text-primary"
        >
          <Link to="/platform/companies">
            <ArrowLeft aria-hidden="true" className="size-3.5" />
            Back to companies
          </Link>
        </Button>
      </div>

      {loading && <DetailsSkeleton />}

      {!loading && error && (
        <Card className="rounded-2xl border border-border bg-card p-6 shadow-xs ring-0">
          <div className="space-y-3">
            <Alert variant="destructive" className="border-destructive/20 bg-(--alert-bg)">
              <AlertCircle aria-hidden="true" className="size-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={retryLoad}
              className="rounded-xl"
            >
              Try again
            </Button>
          </div>
        </Card>
      )}

      {!loading && notFound && !error && (
        <Card className="flex flex-col items-center justify-center rounded-2xl border border-border bg-card px-6 py-12 text-center shadow-xs ring-0">
          <span className="mb-3 grid size-12 place-items-center rounded-2xl bg-muted text-primary">
            <Building2 aria-hidden="true" className="size-6" />
          </span>
          <h1 className="text-lg font-semibold text-foreground">Company not found</h1>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            This company record could not be located or you no longer have access to it.
          </p>
          <Button asChild variant="outline" size="sm" className="mt-4 rounded-xl">
            <Link to="/platform/companies">Return to companies</Link>
          </Button>
        </Card>
      )}

      {!loading && application && (
        <>
          <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div className="flex items-start gap-4">
              <span
                aria-hidden="true"
                className="grid size-14 shrink-0 place-items-center rounded-2xl bg-accent text-xl font-semibold text-accent-foreground ring-1 ring-primary/15"
              >
                {getCompanyInitial(application.name)}
              </span>
              <div className="min-w-0 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                    {application.name}
                  </h1>
                  <StatusBadge
                    tone={application.status}
                    label={getStatusLabel(application.status)}
                  />
                </div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                  <span className="font-mono font-medium text-foreground">{application.code}</span>
                  <span>Submitted {formatSubmittedDate(application.created_at)}</span>
                  <span
                    className={cn(
                      'inline-flex items-center gap-1 font-medium',
                      application.plan_valid ? 'text-success' : 'text-muted-foreground',
                    )}
                  >
                    {application.plan_valid ? (
                      <CheckCircle2 aria-hidden="true" className="size-3.5" />
                    ) : (
                      <Clock aria-hidden="true" className="size-3.5" />
                    )}
                    {getBillingValidationLabel(application.plan_valid)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {notice && (
            <p
              role="status"
              className="rounded-xl border border-border bg-muted/60 px-4 py-3 text-sm font-medium text-foreground"
            >
              {notice}
            </p>
          )}

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <Card className="rounded-2xl border border-border bg-card shadow-xs ring-0 lg:col-span-2">
              <CardHeader className="border-b border-border/60 pb-4">
                <CardTitle className="text-base font-semibold">Company & contact details</CardTitle>
                <CardDescription>
                  Submitted organization profile, location, and administrator contact information.
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-5">
                <dl className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
                  {fields.map(([key, label]) => (
                    <div key={key} className="min-w-0">
                      <dt className="text-xs font-medium text-muted-foreground">{label}</dt>
                      <dd className="mt-1 break-words text-sm font-medium text-foreground">
                        {String(Reflect.get(application, key) ?? '') || '—'}
                      </dd>
                    </div>
                  ))}
                  <div>
                    <dt className="text-xs font-medium text-muted-foreground">Date format</dt>
                    <dd className="mt-1 text-sm font-medium text-foreground">
                      {String(Reflect.get(application, 'date_format') ?? '') || '—'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-muted-foreground">Billing validation</dt>
                    <dd className="mt-1 text-sm font-medium text-foreground">
                      {getBillingValidationLabel(application.plan_valid)}
                    </dd>
                  </div>
                </dl>
              </CardContent>
            </Card>

            <div className="space-y-6">
              {canManageBilling && (
                <Card className="rounded-2xl border border-border bg-card shadow-xs ring-0">
                  <CardHeader className="border-b border-border/60 pb-4">
                    <CardTitle className="text-base font-semibold">Subscription & billing</CardTitle>
                    <CardDescription>
                      Manage Stripe checkout and current plan status.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="pt-4">
                    <SubscriptionPanel
                      id={application.id}
                      pending={application.status === 'pending'}
                      refresh={retryLoad}
                    />
                  </CardContent>
                </Card>
              )}

              <Card className="rounded-2xl border border-border bg-card shadow-xs ring-0">
                <CardHeader className="border-b border-border/60 pb-4">
                  <CardTitle className="text-base font-semibold">Company status action</CardTitle>
                  <CardDescription>
                    Control workspace availability for this organization.
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-4">
                  {action ? (
                    <form onSubmit={(event) => submitDecision(event, action)}>
                      <fieldset disabled={busy} className="m-0 grid gap-4 border-0 p-0">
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
                              ? 'h-11 w-full rounded-xl bg-destructive px-6 py-2.5 text-sm font-semibold text-destructive-foreground shadow-xs transition-all hover:bg-destructive/90'
                              : 'h-11 w-full rounded-xl bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground shadow-xs transition-all hover:bg-[#084d42]'
                          }
                        >
                          {DECISION_LABELS[action]}
                        </Button>
                      </fieldset>
                    </form>
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      {!application.plan_valid && application.status !== 'closed'
                        ? 'A confirmed subscription activates a new company automatically.'
                        : 'No status actions are available for this company.'}
                    </p>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
