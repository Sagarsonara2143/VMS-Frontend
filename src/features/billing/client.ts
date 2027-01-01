import { browserPost } from '../../shared/services/api/client.ts'
import { authenticatedGet, authenticatedPost } from '../auth/session.ts'

export type Plan = {
  id: string; name: string; code: string; price: string; currency: string
  cycle: 'monthly' | 'annual'; employee_limit: number; gate_limit: number; storage_gb: number
  grace_days: number; is_visible: boolean; is_available: boolean; featured: boolean; branch_limit: number
  monthly_visit_limit: number; modules: string[]
}
type Catalog = { results: Plan[]; has_next: boolean; reserved_plan_id?: string | null }
type Subscription = {
  status: 'pending' | 'grace' | 'trial' | 'active' | 'scheduled' | 'expired' | 'revoked'
  stripe_enabled?: boolean; paid_through?: string | null; plan_code: string | null; starts_at: string | null; ends_at: string | null
}

function isPlan(value: unknown): value is Plan {
  if (!value || typeof value !== 'object') return false
  const row = value as Partial<Plan>
  return typeof row.id === 'string' && typeof row.name === 'string' && typeof row.code === 'string'
    && typeof row.price === 'string' && typeof row.currency === 'string'
    && (row.cycle === 'monthly' || row.cycle === 'annual')
    && [row.grace_days, row.employee_limit, row.gate_limit, row.storage_gb, row.branch_limit, row.monthly_visit_limit].every(n => Number.isSafeInteger(n) && Number(n) >= 0)
    && [row.is_visible, row.is_available, row.featured].every(flag => typeof flag === 'boolean')
    && Array.isArray(row.modules) && row.modules.every(item => typeof item === 'string')
}

function isCatalog(value: unknown): value is Catalog {
  return !!value && typeof value === 'object' && 'results' in value && Array.isArray(value.results)
    && (!('reserved_plan_id' in value) || value.reserved_plan_id === null ||
      (typeof value.reserved_plan_id === 'string' && value.reserved_plan_id.length > 0))
    && value.results.every(isPlan) && 'has_next' in value && typeof value.has_next === 'boolean'
}

export function offers(payment_token: string, page: number) {
  return browserPost('billing/offers/', isCatalog, { payment_token, page })
}

export function pay(payment_token: string, plan_id: string) {
  return browserPost('billing/checkout/', value => stripeLink(value), { payment_token, plan_id })
}

function isSubscription(value: unknown): value is Subscription {
  if (!value || typeof value !== 'object') return false
  const row = value as Partial<Subscription>
  return typeof row.status === 'string'
    && ['pending', 'grace', 'trial', 'active', 'expired', 'scheduled', 'revoked'].includes(row.status)
    && (row.plan_code === null || typeof row.plan_code === 'string')
    && (row.paid_through == null || (typeof row.paid_through === 'string' && Number.isFinite(Date.parse(row.paid_through))))
    && [row.starts_at, row.ends_at].every(date => row.status === 'pending'
      ? date === null : typeof date === 'string' && Number.isFinite(Date.parse(date)))
}

const plans = 'billing/plans/'
const subscriptionPath = (id: string) => 'billing/subscriptions/' + encodeURIComponent(id) + '/'

export function listPlans(page: number, signal: AbortSignal) {
  return authenticatedGet(plans + '?page=' + page, isCatalog, signal)
}

export function createPlan(fields: Record<string, unknown>, signal: AbortSignal, replaces?: string) {
  return authenticatedPost(replaces ? plans + encodeURIComponent(replaces) + '/' : plans, fields, isPlan, signal)
}

export function publish(plan: Plan, signal: AbortSignal, original: Plan) {
  const { is_available, is_visible, featured } = plan
  const changes = Object.fromEntries(Object.entries({ is_available, is_visible, featured })
    .filter(([key, value]) => value !== original[key as 'is_available' | 'is_visible' | 'featured']))
  if (!Object.keys(changes).length) return Promise.resolve(original)
  return authenticatedPost(plans + encodeURIComponent(plan.id) + '/', changes,
    isPlan, signal, 'PATCH')
}

export function getSubscription(id: string, signal: AbortSignal) {
  return authenticatedGet(subscriptionPath(id), isSubscription, signal)
}

export function stripeLink(value: unknown, portal = false): value is { url: string } {
  if (!value || typeof value !== 'object' || !('url' in value) || typeof value.url !== 'string') return false
  try {
    const url = new URL(value.url)
    return !url.username && !url.password && (portal
      ? url.origin === 'https://billing.stripe.com' && url.pathname.startsWith('/p/login/')
      : url.origin === 'https://checkout.stripe.com')
  } catch {
    return false
  }
}

export function issueCheckout(id: string, planId: string, signal: AbortSignal) {
  return authenticatedPost('billing/checkout/' + encodeURIComponent(id) + '/', { plan_id: planId },
    value => stripeLink(value), signal)
}


export function resumeSelection(catalog: Catalog) {
  const reserved = catalog.reserved_plan_id
  const selected = reserved
    ? catalog.results.find(plan => plan.id === reserved)
    : catalog.results.find(plan => plan.cycle === 'monthly') ?? catalog.results[0]
  if (reserved && !selected) throw new Error('Reserved plan unavailable')
  return { selected, cycle: selected?.cycle ?? 'monthly' }
}
