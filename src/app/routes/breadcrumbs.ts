import { matchPath } from 'react-router-dom'
import type { BreadcrumbItem } from '@/shared/types/layout.types'

const routes = [
  { path: '/platform/companies/:companyId', label: 'Company details', parent: '/platform/companies', dynamic: true },
  { path: '/platform/companies', label: 'Companies' },
  { path: '/platform/plans', label: 'Plans & Pricing' },
  { path: '/workspace/applications', label: 'Company applications' },
  { path: '/workspace/subscription', label: 'Billing' },
  { path: '/workspace', label: 'Companies' },
]

export function resolveBreadcrumbs(pathname: string, companyName = ''): BreadcrumbItem[] {
  const route = routes.find((item) => matchPath({ path: item.path, end: true }, pathname))
  if (!route) return []
  const root = pathname.startsWith('/platform/') ? '/platform' : '/workspace'
  const items: BreadcrumbItem[] = [{ label: root === '/platform' ? 'Platform Admin' : 'Workspace', path: root }]
  if (route.parent) items.push({ label: 'Companies', path: route.parent })
  items.push({ label: route.dynamic && companyName ? companyName : route.label })
  return items
}
