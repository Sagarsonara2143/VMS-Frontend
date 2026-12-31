import { useEffect, useRef } from 'react'
import { Link, Outlet, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { Building2, Contact, DoorOpen, LogOut, Menu, Network, RefreshCw, ShieldCheck, Users, X } from 'lucide-react'
import { tenantNavigation } from '@/config/navigation/tenant.navigation'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { labels } from '@/features/masters/api'
import { TenantProvider } from '@/features/tenants/TenantProvider'
import { useTenant } from '@/features/tenants/context'
import { sections } from '@/features/tenants/dashboard'
import { useWorkspace } from '@/features/tenants/useWorkspace'
import { ConnectionStatus } from '@/shared/components/feedback/ConnectionStatus'
import { AppLayout } from '@/shared/components/layout/AppLayout'
import { AppHeader } from '@/shared/components/layout/AppHeader'
import '@/features/tenants/workspace.css'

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
  const drawer = useRef<HTMLDialogElement>(null)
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
    drawer.current?.close()
    return () => { document.title = 'VMS · Sign in' }
  }, [current.label])

  function reloadCompanies() {
    drawer.current?.close()
    choose('')
    navigate(home.path)
  }

  async function signOut() {
    drawer.current?.close()
    await logout()
    navigate('/login', { replace: true })
  }

  const navigation = <div className="company-rail">
    <div className="company-brand">
      <img src="/vms.svg" width="36" height="36" alt="" />VMS
      <button className="ml-auto lg:hidden" aria-label="Close navigation" onClick={() => drawer.current?.close()}><X /></button>
    </div>
    <nav aria-label="Workspace navigation">
      <small>Workspace</small>
      {links.map(({ path, label, icon: Icon }) =>
        <Link key={path} to={path} aria-current={current.path === path ? 'page' : undefined}
          onClick={event => {
            if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
            drawer.current?.close()
            if (path === home.path && selected) refresh()
          }}>
          <Icon size={18} aria-hidden />{label}
        </Link>)}
    </nav>
    <footer>
      <div className="company-account">
        <span aria-hidden>{email.charAt(0).toUpperCase()}</span>
        <div className="min-w-0">
          <strong>{data?.is_company_admin ? 'Company administrator' : 'My account'}</strong>
          <p className="truncate" title={email}>{email}</p>
        </div>
      </div>
      <button onClick={reloadCompanies}><RefreshCw size={17} />Reload companies</button>
      <button disabled={isBusy} onClick={signOut}><LogOut size={17} />Sign out</button>
    </footer>
  </div>

  return <AppLayout collapsed={false}
    sidebar={<>
      <aside className="sticky top-0 hidden h-svh lg:block">{navigation}</aside>
      <dialog className="company-drawer" ref={drawer} aria-label="Company workspace">{navigation}</dialog>
    </>}
    header={<AppHeader
      leading={<button className="rounded-md p-2 hover:bg-muted lg:hidden" aria-label="Open navigation"
        aria-haspopup="dialog" onClick={() => drawer.current?.showModal()}><Menu size={21} /></button>}
      breadcrumbs={[{ label: 'Company workspace', path: home.path }, { label: current.label }]}
      actions={<ConnectionStatus className="max-w-[36vw] wrap-anywhere" />} />}>
    {logoutFailed && <p role="alert" className="rounded-lg bg-(--alert-bg) px-4 py-3 text-sm text-destructive">{message}</p>}
    <Outlet context={workspace} />
  </AppLayout>
}
