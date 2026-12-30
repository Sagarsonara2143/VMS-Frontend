import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  FileText,
  RefreshCw,
  ShieldAlert,
  Sparkles,
} from 'lucide-react'
import { Link, useLocation, useOutletContext, useParams } from 'react-router-dom'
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
import { Skeleton } from '@/shared/components/ui/skeleton'
import { ApiError, validationMessage } from '@/shared/services/api/client'
import { cn } from '@/shared/utils/cn'

const MAX_LOOKUP_PAGES = 10

type TabId = 'overview' | 'billing' | 'access'

function parseHashTab(hash: string): TabId {
  const clean = hash.replace(/^#/, '')
  if (clean === 'billing' || clean === 'access' || clean === 'overview') return clean
  return 'overview'
}

function CopyChip({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false)

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1400)
    } catch {
      setCopied(false)
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={`Copy ${label}`}
      className="group/copy inline-flex max-w-full items-center gap-1.5 rounded-md border border-slate-200/80 bg-[#F6F8F7] px-2 py-0.5 font-mono text-xs font-medium text-slate-800 transition-colors hover:border-slate-300 hover:bg-slate-100"
    >
      <span className="truncate">{value}</span>
      {copied ? (
        <Check className="size-3.5 shrink-0 text-emerald-600" aria-hidden="true" />
      ) : (
        <Copy
          className="size-3 shrink-0 text-slate-400 transition-colors group-hover/copy:text-slate-700"
          aria-hidden="true"
        />
      )}
    </button>
  )
}

function DetailsSkeleton() {
  return (
    <div className="space-y-5" role="status" aria-label="Loading company details">
      <div className="flex items-center justify-between">
        <Skeleton className="h-9 w-36 rounded-lg" />
        <Skeleton className="h-9 w-24 rounded-lg" />
      </div>
      <Skeleton className="h-32 w-full rounded-xl" />
      <Skeleton className="h-11 w-96 rounded-lg" />
      <Skeleton className="h-[420px] w-full rounded-xl" />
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
  const [activeTab, setActiveTab] = useState<TabId>(() => parseHashTab(location.hash))
  const [reasonLength, setReasonLength] = useState(0)
  const [error, setError] = useState('')
  const [missingRecord, setMissingRecord] = useState(false)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState<{ tone: 'success' | 'error'; text: string } | null>(null)
  const [refreshTick, setRefreshTick] = useState(0)
  const writeRef = useRef<AbortController | null>(null)
  const formRef = useRef<HTMLFormElement | null>(null)
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])

  const setCompanyName = useOutletContext<(name: string) => void>()
  useEffect(() => {
    setCompanyName(application?.id === companyId ? application.name : '')
    return () => setCompanyName('')
  }, [application, companyId, setCompanyName])

  useEffect(() => {
    setActiveTab(parseHashTab(location.hash))
  }, [location.hash])

  useEffect(() => {
    if (!canManageBilling && activeTab === 'billing') {
      setActiveTab('overview')
    }
  }, [canManageBilling, activeTab])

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

  function selectTab(tab: TabId) {
    setActiveTab(tab)
    if (window.location.hash !== `#${tab}`) {
      window.history.replaceState(null, '', `#${tab}`)
    }
  }

  function retryLoad() {
    setError('')
    setMissingRecord(false)
    setNotice(null)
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
    setNotice(null)

    try {
      const updated = await decide(application.id, action, reason, controller.signal)
      if (controller.signal.aborted) return
      setApplication((prev) => (prev ? { ...prev, ...updated } : updated))
      formRef.current?.reset()
      setReasonLength(0)
      setNotice({ tone: 'success', text: `${updated.name} · ${updated.status}` })
    } catch (cause) {
      if (controller.signal.aborted) return
      const status = cause instanceof ApiError ? cause.status : 0
      setNotice({
        tone: 'error',
        text:
          validationMessage(cause) ||
          (status === 409
            ? 'Check the plan, administrator and current status.'
            : status === 400
              ? 'Check all fields, including the company code and time zone.'
              : status === 429
                ? 'Too many requests. Try again later.'
                : 'Change not confirmed. Refresh before retrying.'),
      })
    } finally {
      if (!controller.signal.aborted) setBusy(false)
    }
  }

  const action = application ? actionFor(application) : null
  const hasDateFormatInFields = fields.some(([key]) => key === 'date_format')

  const visibleTabs: Array<{
    id: TabId
    label: string
    icon: typeof FileText
    badge?: string
  }> = [
      { id: 'overview', label: 'Company & contact details', icon: FileText },
      ...(canManageBilling
        ? [{ id: 'billing' as const, label: 'Subscription & billing', icon: CreditCard }]
        : []),
      {
        id: 'access',
        label: 'Access & status',
        icon: ShieldAlert,
        badge: action ? 'Action' : undefined,
      },
    ]

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const count = visibleTabs.length
    if (event.key === 'ArrowRight') {
      event.preventDefault()
      const next = (index + 1) % count
      selectTab(visibleTabs[next].id)
      tabRefs.current[next]?.focus()
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault()
      const prev = (index - 1 + count) % count
      selectTab(visibleTabs[prev].id)
      tabRefs.current[prev]?.focus()
    }
  }

  return (
    <div className="mx-auto max-w-[1360px] space-y-5">
      {/* Top utility bar with Back & Refresh */}
      <div className="flex items-center justify-between gap-3">
        <Link
          to="/platform/companies"
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200/90 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition-colors hover:border-[#0b362c]/35 hover:bg-[#0b362c]/[0.03] hover:text-[#0b362c]"
        >
          <ArrowLeft aria-hidden="true" className="size-3.5" />
          Back to companies
        </Link>

        {application && (
          <button
            type="button"
            disabled={loading || busy}
            onClick={retryLoad}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200/90 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition-colors hover:border-[#0b362c]/35 hover:bg-slate-50 hover:text-[#0b362c] disabled:opacity-50"
          >
            <RefreshCw
              className={cn('size-3.5 text-slate-500', loading && 'animate-spin')}
              aria-hidden="true"
            />
            Refresh
          </button>
        )}
      </div>

      {loading && <DetailsSkeleton />}

      {!loading && error && (
        <div className="rounded-xl border border-rose-200 bg-white p-6 shadow-2xs">
          <div className="space-y-4">
            <Alert variant="destructive" className="border-destructive/20 bg-(--alert-bg)">
              <AlertCircle aria-hidden="true" className="size-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
            <Button type="button" variant="outline" size="sm" onClick={retryLoad} className="rounded-lg">
              Try again
            </Button>
          </div>
        </div>
      )}

      {!loading && notFound && !error && (
        <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200/90 bg-white px-6 py-14 text-center shadow-2xs">
          <span className="mb-3 grid size-12 place-items-center rounded-xl bg-emerald-50 text-[#0b362c] ring-1 ring-emerald-700/15">
            <Building2 aria-hidden="true" className="size-6" />
          </span>
          <h1 className="text-lg font-semibold text-slate-950">Company not found</h1>
          <p className="mt-1 max-w-sm text-sm text-slate-500">
            This company record could not be located or you no longer have access to it.
          </p>
          <Button asChild variant="outline" size="sm" className="mt-4 rounded-lg">
            <Link to="/platform/companies">Return to companies</Link>
          </Button>
        </div>
      )}

      {!loading && application && (
        <>
          {/* Enhanced organization header */}
          <section className="overflow-hidden rounded-xl border border-slate-200/90 bg-white shadow-2xs">
            <div className="relative bg-gradient-to-r from-[#0b362c]/[0.05] via-transparent to-emerald-500/[0.05] px-5 py-5 sm:px-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-center gap-4">
                  <div
                    aria-hidden="true"
                    className="grid size-13 shrink-0 place-items-center rounded-xl bg-[#0b362c] text-lg font-semibold text-emerald-100 shadow-xs ring-1 ring-emerald-400/25"
                  >
                    {getCompanyInitial(application.name)}
                  </div>

                  <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h1 className="truncate text-xl font-semibold tracking-tight text-slate-950 sm:text-2xl">
                        {application.name}
                      </h1>
                      <StatusBadge
                        tone={application.status}
                        label={getStatusLabel(application.status)}
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-slate-500 tabular-nums">
                      <CopyChip value={application.code} label="company code" />
                      <span>Submitted {formatSubmittedDate(application.created_at)}</span>
                      <span
                        className={cn(
                          'inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-medium',
                          application.plan_valid
                            ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/15'
                            : 'bg-slate-100 text-slate-600',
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
            </div>

            <div className="grid grid-cols-1 divide-y divide-slate-100 border-t border-slate-200/70 bg-[#F9FBFA] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
              <div className="px-5 py-3 sm:px-6">
                <span className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                  Billing state
                </span>
                <p className="mt-0.5 text-xs font-semibold text-slate-800">
                  {getBillingValidationLabel(application.plan_valid)}
                </p>
              </div>
              <div className="px-5 py-3 sm:px-6">
                <span className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                  Workspace status
                </span>
                <p className="mt-0.5 text-xs font-semibold text-slate-800">
                  {getStatusLabel(application.status)}
                </p>
              </div>
              <div className="px-5 py-3 sm:px-6">
                <span className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                  Record ID
                </span>
                <p className="mt-0.5 truncate font-mono text-xs text-slate-600">
                  {application.id}
                </p>
              </div>
            </div>
          </section>

          {notice && (
            <div
              role="status"
              className={cn(
                'rounded-xl border px-4 py-3 text-sm font-medium',
                notice.tone === 'error'
                  ? 'border-rose-200 bg-rose-50/80 text-rose-900'
                  : 'border-emerald-200 bg-emerald-50/80 text-emerald-950',
              )}
            >
              {notice.text}
            </div>
          )}

          {/* Underline tab bar */}
          <div className="border-b border-slate-200">
            <nav
              role="tablist"
              aria-label="Company sections"
              className="-mb-px flex gap-1 overflow-x-auto sm:gap-2"
            >
              {visibleTabs.map(({ id, label, icon: Icon, badge }, index) => {
                const selected = activeTab === id
                return (
                  <button
                    key={id}
                    ref={(el) => {
                      tabRefs.current[index] = el
                    }}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    aria-controls={`panel-${id}`}
                    id={`tab-${id}`}
                    tabIndex={selected ? 0 : -1}
                    onClick={() => selectTab(id)}
                    onKeyDown={(e) => handleTabKeyDown(e, index)}
                    className={cn(
                      'inline-flex shrink-0 items-center gap-2 border-b-2 px-4 py-2.5 text-[13px] font-semibold transition-colors',
                      selected
                        ? 'border-[#0b362c] text-[#0b362c]'
                        : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-900',
                    )}
                  >
                    <Icon className="size-4" aria-hidden="true" />
                    <span>{label}</span>
                    {badge && (
                      <span className="rounded-full bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
                        {badge}
                      </span>
                    )}
                  </button>
                )
              })}
            </nav>
          </div>

          {/* Tab 1: Overview */}
          {activeTab === 'overview' && (
            <section
              id="panel-overview"
              role="tabpanel"
              aria-labelledby="tab-overview"
              className="overflow-hidden rounded-xl border border-slate-200/90 bg-white shadow-2xs"
            >
              <div className="border-b border-slate-100 px-6 py-4">
                <h2 className="text-sm font-semibold text-slate-950">
                  Company &amp; contact details
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Submitted organization profile, location, and administrator contact information.
                </p>
              </div>

              <dl className="grid grid-cols-1 divide-y divide-slate-100 sm:grid-cols-2 sm:divide-y-0 xl:grid-cols-3">
                {fields.map(([key, label]) => {
                  const rawValue = String(Reflect.get(application, key) ?? '') || '—'
                  const isCopyable =
                    key === 'code' || key === 'email' || key.endsWith('_email')
                  return (
                    <div
                      key={key}
                      className="min-w-0 border-b border-slate-100 px-6 py-4 transition-colors hover:bg-slate-50/50 sm:border-r sm:border-slate-100 xl:nth-[3n]:border-r-0"
                    >
                      <dt className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                        {label}
                      </dt>
                      <dd className="mt-1.5 text-sm font-medium text-slate-900">
                        {isCopyable && rawValue !== '—' ? (
                          <CopyChip value={rawValue} label={label} />
                        ) : (
                          <span className="break-words">{rawValue}</span>
                        )}
                      </dd>
                    </div>
                  )
                })}

                {!hasDateFormatInFields && (
                  <div className="min-w-0 border-b border-slate-100 px-6 py-4 transition-colors hover:bg-slate-50/50 sm:border-r sm:border-slate-100 xl:nth-[3n]:border-r-0">
                    <dt className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                      Date format
                    </dt>
                    <dd className="mt-1.5 text-sm font-medium text-slate-900 tabular-nums">
                      {String(Reflect.get(application, 'date_format') ?? '') || '—'}
                    </dd>
                  </div>
                )}

                <div className="min-w-0 border-b border-slate-100 px-6 py-4 transition-colors hover:bg-slate-50/50 sm:border-r sm:border-slate-100 xl:nth-[3n]:border-r-0">
                  <dt className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                    Billing validation
                  </dt>
                  <dd className="mt-1.5 text-sm font-medium text-emerald-700">
                    {getBillingValidationLabel(application.plan_valid)}
                  </dd>
                </div>
              </dl>
            </section>
          )}

          {/* Tab 2: Subscription & billing (compact, high-density) */}
          {activeTab === 'billing' && canManageBilling && (
            <section
              id="panel-billing"
              role="tabpanel"
              aria-labelledby="tab-billing"
              className="space-y-4"
            >
              {/* Compact top bar: title + inline meta + validation pill */}
              <div className="flex flex-col gap-3 rounded-xl border border-slate-200/90 bg-white px-5 py-3.5 shadow-2xs lg:flex-row lg:items-center lg:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-sm font-semibold text-slate-950">Subscription &amp; billing</h2>
                    <span className="text-xs text-slate-400">·</span>
                    <span className="font-mono text-xs text-slate-600">{application.code}</span>
                    <span className="text-xs text-slate-400">·</span>
                    <span className="text-xs text-slate-500">
                      Workspace: <strong className="font-medium text-slate-800">{getStatusLabel(application.status)}</strong>
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Stripe test mode · Updates can take up to a minute after checkout. Refresh to sync.
                  </p>
                </div>

                <span
                  className={cn(
                    'inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset',
                    application.plan_valid
                      ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/20'
                      : 'bg-amber-50 text-amber-800 ring-amber-600/20',
                  )}
                >
                  {application.plan_valid ? (
                    <CheckCircle2 className="size-3.5" aria-hidden="true" />
                  ) : (
                    <Clock className="size-3.5" aria-hidden="true" />
                  )}
                  {getBillingValidationLabel(application.plan_valid)}
                </span>
              </div>

              {/* SubscriptionPanel with tighter card density */}
              <div className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-2xs sm:p-5 [&_.grid]:gap-4 [&_[class*='plan']]:p-4">
                <SubscriptionPanel
                  id={application.id}
                  pending={application.status === 'pending'}
                  refresh={retryLoad}
                />
              </div>
            </section>
          )}

          {/* Tab 3: Access & status */}
          {activeTab === 'access' && (
            <section
              id="panel-access"
              role="tabpanel"
              aria-labelledby="tab-access"
              className="overflow-hidden rounded-xl border border-slate-200/90 bg-white shadow-2xs"
            >
              <div className="flex items-start gap-2.5 border-b border-slate-100 px-6 py-4">
                <ShieldAlert
                  className="mt-0.5 size-4 shrink-0 text-rose-600"
                  aria-hidden="true"
                />
                <div>
                  <h2 className="text-sm font-semibold text-slate-950">Company status action</h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Control workspace availability for this organization.
                  </p>
                </div>
              </div>

              <div className="max-w-xl space-y-5 p-6">
                {action ? (
                  <form
                    ref={formRef}
                    onSubmit={(event) => submitDecision(event, action)}
                    className="space-y-4"
                  >
                    <fieldset disabled={busy} className="m-0 grid gap-4 border-0 p-0">
                      <div
                        onInput={(e) => {
                          const target = e.target as HTMLInputElement | HTMLTextAreaElement
                          if (target?.name === 'reason') {
                            setReasonLength(target.value.length)
                          }
                        }}
                      >
                        <TextField
                          id={'reason-' + application.id}
                          name="reason"
                          label="Decision reason"
                          maxLength={300}
                          required
                        />
                      </div>
                      <div className="flex items-center justify-between text-xs text-slate-500 tabular-nums">
                        <span>Recorded in the platform audit log.</span>
                        <span>{reasonLength}/300</span>
                      </div>
                      <Button
                        type="submit"
                        disabled={busy}
                        variant={action === 'suspend' ? 'default' : 'primaryAction'}
                        className={cn(
                          'h-10 w-full rounded-lg px-5 text-sm font-semibold shadow-2xs transition-colors sm:w-fit',
                          action === 'suspend' &&
                          'bg-rose-700 text-white hover:bg-rose-800',
                        )}
                      >
                        {busy ? 'Saving…' : DECISION_LABELS[action]}
                      </Button>
                    </fieldset>
                  </form>
                ) : (
                  <p className="text-sm leading-relaxed text-slate-500">
                    {!application.plan_valid && application.status !== 'closed'
                      ? 'A confirmed subscription activates a new company automatically.'
                      : 'No status actions are available for this company.'}
                  </p>
                )}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  )
}