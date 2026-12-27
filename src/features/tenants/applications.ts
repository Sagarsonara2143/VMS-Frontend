import { authenticatedGet, authenticatedPost } from '../auth/session.ts'

export type Decision = 'activate' | 'suspend' | 'reactivate'
type Application = {
  id: string; code: string; name: string; status: 'pending' | 'active' | 'suspended' | 'closed'
  plan_valid?: boolean
}
type Page = { can_manage: boolean; results: Application[]; next: string | null; previous: string | null }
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

export function listApplications(page: number, search: string, signal: AbortSignal) {
  const params = new URLSearchParams({ page: String(page), search })
  return authenticatedGet(base + '?' + params,
    (value): value is Page => !!value && typeof value === 'object' &&
      'can_manage' in value && typeof value.can_manage === 'boolean' &&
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
