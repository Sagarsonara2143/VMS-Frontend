import { authenticatedGet, authenticatedPost } from '../auth/session.ts'

export type Plan = {
  id: string; name: string; code: string; price: string; currency: string
  cycle: 'monthly' | 'annual'; trial_days: number; branch_limit: number
  monthly_visit_limit: number; modules: string[]
}
type Catalog = { results: Plan[]; has_next: boolean }
type Subscription = {
  status: 'pending' | 'trial' | 'active' | 'scheduled' | 'expired' | 'revoked'
  stripe_enabled?: boolean; plan_code: string | null; starts_at: string | null; ends_at: string | null
}

function isPlan(value: unknown): value is Plan {
  if (!value || typeof value !== 'object') return false
  const row = value as Partial<Plan>
  return typeof row.id === 'string' && typeof row.name === 'string' && typeof row.code === 'string'
    && typeof row.price === 'string' && typeof row.currency === 'string'
    && (row.cycle === 'monthly' || row.cycle === 'annual')
    && [row.trial_days, row.branch_limit, row.monthly_visit_limit].every(n => Number.isSafeInteger(n) && Number(n) >= 0)
    && Array.isArray(row.modules) && row.modules.every(item => typeof item === 'string')
}

function isSubscription(value: unknown): value is Subscription {
  if (!value || typeof value !== 'object') return false
  const row = value as Partial<Subscription>
  return typeof row.status === 'string'
    && ['pending', 'trial', 'active', 'expired', 'scheduled', 'revoked'].includes(row.status)
    && (row.plan_code === null || typeof row.plan_code === 'string')
    && [row.starts_at, row.ends_at].every(date => row.status === 'pending'
      ? date === null : typeof date === 'string' && Number.isFinite(Date.parse(date)))
}

const plans = 'billing/plans/'
const subscriptionPath = (id: string) => 'billing/subscriptions/' + encodeURIComponent(id) + '/'

export function listPlans(page: number, signal: AbortSignal) {
  return authenticatedGet(plans + '?page=' + page, (value): value is Catalog =>
    !!value && typeof value === 'object' && 'results' in value && Array.isArray(value.results)
    && value.results.every(isPlan) && 'has_next' in value && typeof value.has_next === 'boolean', signal)
}

export function createPlan(fields: Record<string, unknown>, signal: AbortSignal) {
  return authenticatedPost(plans, fields, isPlan, signal)
}

export function getSubscription(id: string, signal: AbortSignal) {
  return authenticatedGet(subscriptionPath(id), isSubscription, signal)
}

export function startTrial(id: string, planId: string, signal: AbortSignal) {
  return authenticatedPost(subscriptionPath(id), { plan_id: planId }, isSubscription, signal)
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
