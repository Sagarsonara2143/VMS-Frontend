import { isEmptyData } from '../../shared/services/api/client.ts'
import { authenticatedGet, authenticatedPost } from '../auth/session.ts'

export const labels = {
  branches: 'Branches and plants', departments: 'Departments',
  designations: 'Designations', employees: 'Employees and hosts', gates: 'Gates',
}
export type Resource = keyof typeof labels
export type Row = { id: string; name: string; code: string; is_active: boolean } & Record<string, string | boolean>
type Page = { results: Row[]; next: string | null; previous: string | null }

function isRow(value: unknown): value is Row {
  return !!value && typeof value === 'object' &&
    'id' in value && typeof value.id === 'string' &&
    'name' in value && typeof value.name === 'string' &&
    'code' in value && typeof value.code === 'string' &&
    'is_active' in value && typeof value.is_active === 'boolean'
}

function path(company: string, resource: Resource) {
  return 'tenants/' + encodeURIComponent(company) + '/' + resource + '/'
}

export function list(company: string, resource: Resource, page: number, search: string,
  signal: AbortSignal, active = false, branch?: string) {
  const params = new URLSearchParams({ page: String(page), search })
  if (active) params.set('active', 'true')
  if (branch) params.set('branch_id', branch)
  return authenticatedGet(path(company, resource) + '?' + params,
    (value): value is Page => !!value && typeof value === 'object' &&
      'results' in value && Array.isArray(value.results) && value.results.every(isRow) &&
      'next' in value && (value.next === null || typeof value.next === 'string') &&
      'previous' in value && (value.previous === null || typeof value.previous === 'string'), signal)
}

export async function listOptions(company: string, resource: Resource, signal: AbortSignal, branch?: string) {
  const rows: Row[] = []
  let number = 1
  while (true) {
    signal.throwIfAborted()
    const page = await list(company, resource, number, '', signal, true, branch)
    rows.push(...page.results)
    if (!page.next) return rows
    if (!page.results.length) throw new Error('Invalid lookup page.')
    number += 1
  }
}

export function save(company: string, resource: Resource, id: string | undefined,
  fields: Record<string, unknown>, signal: AbortSignal) {
  const url = path(company, resource) + (id ? encodeURIComponent(id) + '/' : '')
  return authenticatedPost(url, fields, isRow, signal, id ? 'PATCH' : 'POST')
}

export function setAccess(company: string, id: string, email: string, grant: boolean, signal: AbortSignal) {
  return authenticatedPost(path(company, 'branches') + encodeURIComponent(id) + '/access/',
    { email, grant }, isEmptyData, signal)
}
