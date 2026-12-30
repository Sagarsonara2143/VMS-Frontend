import { authenticatedGet } from '../auth/session.ts'
import type { Resource } from '../masters/api.ts'

export const sections = ['branches', 'departments', 'designations', 'employees', 'gates'] as const
type Terms = {
  name: string; currency: string; price: string; cycle: 'monthly' | 'annual'
  employee_limit: number; gate_limit: number; branch_limit: number; monthly_visit_limit: number; storage_gb: number
}
export type Dashboard = {
  tenant_id: string
  is_company_admin: boolean
  counts: Record<Resource, number>
  subscription: { terms: Terms; status: 'active' | 'grace'; paid_through: string | null; valid_until: string } | null
}

function record(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value)
}

function quantity(value: unknown) {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0
}

function date(value: unknown) {
  return typeof value === 'string' && Number.isFinite(Date.parse(value))
}

export function validDashboard(value: unknown, id: string): value is Dashboard {
  if (!record(value) || value.tenant_id !== id || typeof value.is_company_admin !== 'boolean') return false
  const { counts, subscription } = value
  if (!record(counts) || !sections.every(key => quantity(counts[key]))) return false
  if (subscription === null) return true
  if (!value.is_company_admin || !record(subscription) || !date(subscription.valid_until)
    || !(subscription.paid_through === null || date(subscription.paid_through))
    || (subscription.status !== "active" && subscription.status !== "grace")) return false
  const plan = subscription.terms
  return record(plan) && typeof plan.name === 'string' && typeof plan.currency === 'string'
    && /^[A-Z]{3}$/.test(plan.currency) && typeof plan.price === 'string' && /^\d+\.\d{2}$/.test(plan.price)
    && (plan.cycle === 'monthly' || plan.cycle === 'annual')
    && ['employee_limit', 'branch_limit', 'gate_limit', 'monthly_visit_limit', 'storage_gb']
      .every(key => quantity(plan[key]))
}

export function loadDashboard(id: string, signal: AbortSignal) {
  return authenticatedGet('tenants/' + encodeURIComponent(id) + '/dashboard/',
    (value): value is Dashboard => validDashboard(value, id), signal)
}
