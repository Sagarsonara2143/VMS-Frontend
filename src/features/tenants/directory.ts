import { authenticatedGet } from '../auth/session.ts'

export type Company = { id: string; code: string; name: string }
type Directory = { results: Company[]; next: string | null; previous: string | null; count: number }

const uuid = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i

function company(value: unknown): value is Company {
  return !!value && typeof value === 'object' &&
    'id' in value && typeof value.id === 'string' && uuid.test(value.id) &&
    'code' in value && typeof value.code === 'string' &&
    'name' in value && typeof value.name === 'string'
}

function directory(value: unknown): value is Directory {
  return !!value && typeof value === 'object' &&
    'count' in value && Number.isSafeInteger(value.count) &&
    'results' in value && Array.isArray(value.results) && value.results.every(company) &&
    'next' in value && (value.next === null || typeof value.next === 'string') &&
    'previous' in value && (value.previous === null || typeof value.previous === 'string')
}

export function listCompanies(page: number, signal: AbortSignal) {
  return authenticatedGet('tenants/?page=' + page, directory, signal)
}

export async function selectCompany(id: string, signal: AbortSignal) {
  if (!uuid.test(id)) throw new Error('Invalid company')
  return authenticatedGet('tenants/' + id + '/context/',
    (value): value is Company => company(value) && value.id === id, signal)
}

export function soleCompany(page: Directory) {
  return page.count === 1 && page.results.length === 1 && !page.next && !page.previous
    ? page.results[0] : null
}
