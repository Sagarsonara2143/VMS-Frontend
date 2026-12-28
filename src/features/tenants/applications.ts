import { authenticatedGet, authenticatedPost } from '../auth/session.ts'

export type Decision = 'activate' | 'suspend' | 'reactivate'
type Application = {
  id: string; code: string; name: string; status: 'pending' | 'active' | 'suspended' | 'closed'
  created_at?: string; plan_valid?: boolean
}
export const statuses = ['pending', 'active', 'suspended', 'closed'] as const
export type StatusFilter = typeof statuses[number] | ''
type Totals = Record<typeof statuses[number], number>

function validTotals(value: unknown): value is Totals {
  return !!value && typeof value === 'object' && statuses.every(key => {
    const count = Reflect.get(value, key)
    return Number.isSafeInteger(count) && count >= 0
  })
}

type Page = { can_manage: boolean; totals?: Totals; results: Application[]; next: string | null; previous: string | null }
const base = 'tenants/applications/'

export function actionFor(row: Application): Decision | null {
  if (row.status === 'active') return 'suspend'
  if (row.plan_valid !== true) return null
  if (row.status === 'pending') return 'activate'
  return row.status === 'suspended' ? 'reactivate' : null
}

function application(value: unknown): value is Application {
  return !!value && typeof value === 'object' &&
    'id' in value && typeof value.id === 'string' &&
    'name' in value && typeof value.name === 'string' &&
    'code' in value && typeof value.code === 'string' &&
    'status' in value && typeof value.status === 'string' &&
    ['pending', 'active', 'suspended', 'closed'].includes(value.status)
}

export function listApplications(page: number, search: string, signal: AbortSignal, status: StatusFilter = '') {
  const params = new URLSearchParams({ page: String(page), search })
  if (status) params.set('status', status)
  return authenticatedGet(base + '?' + params,
    (value): value is Page => !!value && typeof value === 'object' &&
      'can_manage' in value && typeof value.can_manage === 'boolean' &&
      (!value.can_manage || ('totals' in value && validTotals(value.totals))) &&
      'results' in value && Array.isArray(value.results) && value.results.every(application) &&
      'next' in value && (value.next === null || typeof value.next === 'string') &&
      'previous' in value && (value.previous === null || typeof value.previous === 'string'), signal)
}

export function apply(fields: Record<string, string>, signal: AbortSignal) {
  return authenticatedPost(base, fields, application, signal)
}

export function decide(id: string, action: Decision, reason: string, signal: AbortSignal) {
  return authenticatedPost(base + encodeURIComponent(id) + '/' + action + '/', { reason },
    (value): value is Application => application(value) && value.id === id, signal)
}
