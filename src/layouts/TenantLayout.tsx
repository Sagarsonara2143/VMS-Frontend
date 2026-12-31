import { useEffect } from 'react'
import { Outlet, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { Building2, Contact, DoorOpen, Network, RefreshCw, ShieldCheck, Users } from 'lucide-react'
import { tenantNavigation } from '@/config/navigation/tenant.navigation'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { labels } from '@/features/masters/api'
import { TenantProvider } from '@/features/tenants/TenantProvider'
import { useTenant } from '@/features/tenants/context'
import { sections } from '@/features/tenants/dashboard'
import { useWorkspace } from '@/features/tenants/useWorkspace'
import { ConnectionStatus } from '@/shared/components/feedback/ConnectionStatus'
import { WorkspaceShell } from '@/shared/components/layout/WorkspaceShell'

const icons = { branches: Building2, departments: Network, designations: Contact, employees: Users, gates: DoorOpen }

export function TenantLayout() {
  const { identity } = useAuth()
  return <TenantProvider key={identity?.email}><WorkspaceBoundary /></TenantProvider>
}

function WorkspaceBoundary() {
  const { selected } = useTenant()
  return <WorkspaceLayout key={selected?.id ?? 'picker'} />
}

function WorkspaceLayout() {
  const { identity, logoutFailed, message, isBusy, logout } = useAuth()
  const { selected, choose } = useTenant()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [params] = useSearchParams()
  const workspace = useWorkspace(selected?.id, params.get('section'))
  const { screen, data, grants, refresh } = workspace
  const [home, ...accountLinks] = tenantNavigation
  const links = [
    { ...home, label: selected ? home.label : 'Companies' },
    ...(data ? sections.map(key => ({ path: home.path + '?section=' + key, label: labels[key], icon: icons[key] })) : []),
    ...(grants.includes('roles.view') ? [{ path: home.path + '?section=roles', label: 'Roles and access', icon: ShieldCheck }] : []),
    ...accountLinks,
  ]
  const current = accountLinks.find(item => item.path === pathname.replace(/\/$/, ''))
    ?? links.find(item => item.path === home.path + '?section=' + screen) ?? links[0]
  const email = identity?.email ?? ''
  useEffect(() => {
    document.title = current.label + ' · VMS'
    window.scrollTo(0, 0)
    return () => { document.title = 'VMS · Sign in' }
  }, [current.label])

  function reloadCompanies() {
    choose('')
    navigate(home.path)
  }

  async function signOut() {
    await logout()
    navigate('/login', { replace: true })
  }

  return <WorkspaceShell
    storageKey="vms-tenant-sidebar-collapsed"
    email={email}
    roleLabel={data?.is_company_admin ? 'Company administrator' : 'My account'}
    workspaceLabel="Workspace navigation"
    isBusy={isBusy}
    onLogout={signOut}
    navigation={links}
    activePath={current.path}
    onNavigate={path => { if (path === home.path && selected) refresh() }}
    navigationActions={<button type="button" onClick={reloadCompanies} aria-label="Reload companies" title="Reload companies"
      className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-emerald-50/75 hover:bg-white/8 hover:text-white">
      <RefreshCw className="size-4.5 shrink-0" aria-hidden="true" /><span data-action-label>Reload companies</span>
    </button>}
    breadcrumbs={[{ label: 'Company workspace', path: home.path }, { label: current.label }]}
    headerActions={<ConnectionStatus className="max-w-[36vw] wrap-anywhere" />}>
    {logoutFailed && <p role="alert" className="rounded-lg bg-(--alert-bg) px-4 py-3 text-sm text-destructive">{message}</p>}
    <Outlet context={workspace} />
  </WorkspaceShell>
}
