import { isEmptyData } from '../../shared/services/api/client.ts'
import { authenticatedGet, authenticatedPost } from '../auth/session.ts'

export const capabilities = {
  'organization.manage': 'Manage all company locations',
  'organization.branch': 'Manage employees and gates at assigned branches',
  'roles.view': 'View roles',
  'roles.create': 'Create roles',
  'roles.assign': 'Grant and revoke roles',
  'security.gate': 'Operate assigned gates',
} as const

export type Permission = keyof typeof capabilities
export type Role = { id: string; name: string; system_key: string; permissions: Permission[] }
type Page = { results: Role[]; next: string | null; previous: string | null }

function permissions(value: unknown): value is Permission[] {
  return Array.isArray(value) && value.every(key => typeof key === 'string' && Object.hasOwn(capabilities, key))
}

function role(value: unknown): value is Role {
  return !!value && typeof value === 'object' &&
    'id' in value && typeof value.id === 'string' &&
    'name' in value && typeof value.name === 'string' &&
    'system_key' in value && typeof value.system_key === 'string' &&
    'permissions' in value && permissions(value.permissions)
}

export function can(grants: Permission[], action: Permission) {
  return grants.includes(action)
}

export function canAssign(grants: Permission[], target: Role) {
  return !target.system_key && can(grants, 'roles.assign') &&
    target.permissions.length > 0 && target.permissions.every(code => can(grants, code))
}

function base(company: string) {
  return 'tenants/' + encodeURIComponent(company) + '/'
}

export async function loadPermissions(company: string, signal: AbortSignal) {
  const response = await authenticatedGet(base(company) + 'permissions/',
    (value): value is { permissions: Permission[] } =>
      !!value && typeof value === 'object' &&
      'tenant_id' in value && value.tenant_id === company &&
      'permissions' in value && permissions(value.permissions), signal)
  return response.permissions
}

export function loadRoles(company: string, page: number, signal: AbortSignal) {
  return authenticatedGet(base(company) + 'roles/?page=' + page,
    (value): value is Page => !!value && typeof value === 'object' &&
      'results' in value && Array.isArray(value.results) && value.results.every(role) &&
      'next' in value && (value.next === null || typeof value.next === 'string') &&
      'previous' in value && (value.previous === null || typeof value.previous === 'string'), signal)
}

export function createRole(company: string, name: string, codes: Permission[], signal: AbortSignal) {
  return authenticatedPost(base(company) + 'roles/', { name, permissions: codes }, role, signal)
}

export function assign(company: string, id: string, action: 'grant' | 'revoke', email: string, signal: AbortSignal) {
  return authenticatedPost(base(company) + 'roles/' + encodeURIComponent(id) + '/' + action + '/',
    { email }, isEmptyData, signal)
}
