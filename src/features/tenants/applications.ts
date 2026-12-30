import { authenticatedGet, authenticatedPost } from '../auth/session.ts'
import {
  APPLICATION_STATUS_VALUES,
  type Application,
  type ApplicationPage,
  type ApplicationSort,
  type ApplicationTotals,
  type Decision,
  type StatusFilter,
} from './types/application.types.ts'

export const statuses = APPLICATION_STATUS_VALUES
export type { Application, ApplicationPage, ApplicationTotals, Decision, StatusFilter }

function validTotals(value: unknown): value is ApplicationTotals {
  return !!value && typeof value === 'object' && statuses.every(key => {
    const count = Reflect.get(value, key)
    return Number.isSafeInteger(count) && count >= 0
  })
}

const base = 'tenants/applications/'

export function actionFor(row: Application): Decision | null {
  if (row.status === 'active') return 'suspend'
  if (row.plan_valid !== true) return null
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

export function listApplications(page: number, search: string, signal: AbortSignal, status: StatusFilter = '', sort: ApplicationSort = 'recent') {
  const params = new URLSearchParams({ page: String(page), search })
  if (sort !== 'recent') params.set('sort', sort)
  if (status) params.set('status', status)
  return authenticatedGet(base + '?' + params,
    (value): value is ApplicationPage => !!value && typeof value === 'object' &&
      (!('page_size' in value) || (Number.isSafeInteger(value.page_size) && Number(value.page_size) > 0)) &&
      'can_manage' in value && typeof value.can_manage === 'boolean' &&
      (!value.can_manage || ('totals' in value && validTotals(value.totals))) &&
      'results' in value && Array.isArray(value.results) && value.results.every(application) &&
      'next' in value && (value.next === null || typeof value.next === 'string') &&
      'previous' in value && (value.previous === null || typeof value.previous === 'string'), signal)
}

export function decide(id: string, action: Decision, reason: string, signal: AbortSignal) {
  return authenticatedPost(base + encodeURIComponent(id) + '/' + action + '/', { reason },
    (value): value is Application => application(value) && value.id === id, signal)
}
