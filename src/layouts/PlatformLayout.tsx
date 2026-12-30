import { platformNavigation } from '@/config/navigation/platform.navigation'
import { resolveBreadcrumbs } from '@/app/routes/breadcrumbs'
import { useEffect, useState } from 'react'
import { Activity, CircleHelp } from 'lucide-react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { ConnectionStatus } from '@/shared/components/feedback/ConnectionStatus'
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/shared/components/ui/dialog'
import { AppLayout } from '@/shared/components/layout/AppLayout'
import { AppSidebar } from '@/shared/components/layout/AppSidebar'
import { AppHeader } from '@/shared/components/layout/AppHeader'
import { cn } from '@/shared/utils/cn'

const SIDEBAR_STORAGE_KEY = 'vms-platform-sidebar-collapsed'

export function PlatformLayout() {
  const { identity, canManageBilling, isBusy, logout } = useAuth()
  const [companyName, setCompanyName] = useState('')
  const [healthOpen, setHealthOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem(SIDEBAR_STORAGE_KEY) === 'true'
    } catch {
      return false
    }
  })

  const location = useLocation()
  const navigate = useNavigate()

  const email = identity?.email ?? ''
  const breadcrumbs = resolveBreadcrumbs(location.pathname, companyName)
  const navigation = platformNavigation.filter((item) => !('requiresBilling' in item) || !item.requiresBilling || canManageBilling)

  useEffect(() => {
    document.title = 'VMS · Platform administration'
    return () => { document.title = 'VMS · Sign in' }
  }, [])

  function handleToggleCollapse() {
    setCollapsed((previous) => {
      const next = !previous
      try { localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next)) } catch { /* Storage may be unavailable. */ }
      return next
    })
  }

  async function handleLogout() {
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <AppLayout collapsed={collapsed}
      sidebar={<AppSidebar collapsed={collapsed} onToggle={handleToggleCollapse}
        email={email} roleLabel="Platform Admin" isBusy={isBusy} onLogout={handleLogout}
        navigation={navigation} navigationActions={
          <Dialog open={healthOpen} onOpenChange={setHealthOpen}>
            <div className="group/nav relative shrink-0 lg:shrink">
              <DialogTrigger
                aria-label={collapsed ? 'System Health' : undefined}
                className={cn(
                  'flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium whitespace-nowrap text-emerald-50/75 transition-colors hover:bg-white/8 hover:text-white',
                  collapsed && 'lg:mx-auto lg:size-11 lg:justify-center lg:px-0',
                )}
              >
                <span className="relative flex shrink-0">
                  <Activity className="size-4.5" aria-hidden="true" />

                </span>
                <span className={cn('truncate', collapsed && 'lg:hidden')}>System Health</span>
              </DialogTrigger>

            </div>
            <DialogContent>
              <DialogTitle>System health</DialogTitle>
              <DialogDescription>Current API and database connectivity</DialogDescription>
              <ConnectionStatus />
            </DialogContent>
          </Dialog>
        } />}
      header={<AppHeader breadcrumbs={breadcrumbs} actions={
          <Dialog>
            <DialogTrigger
              aria-label="Platform help"
              className="ml-auto shrink-0 rounded-full p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-[#0b362c]"
            >
              <CircleHelp className="size-5" />
            </DialogTrigger>
            <DialogContent>
              <DialogTitle>Platform help</DialogTitle>
              <DialogDescription>
                Search companies by name or code. Select a status card to filter the directory.
                Open a company to review registration and billing. CSV exports include selected rows or the current page.
              </DialogDescription>
            </DialogContent>
          </Dialog>
      } />}>
      <Outlet context={setCompanyName} />
    </AppLayout>
  )
}
