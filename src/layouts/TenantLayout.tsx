import { useEffect } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { TenantProvider } from '@/features/tenants/TenantProvider'
import { ConnectionStatus } from '@/shared/components/feedback/ConnectionStatus'
import { Button } from '@/shared/components/ui/button'
import { cn } from '@/shared/utils/cn'

const navItems = [
  { to: '/workspace', label: 'Companies', end: true },
  { to: '/workspace/applications', label: 'Company applications' },
  { to: '/workspace/subscription', label: 'Billing' },
]

export function TenantLayout() {
  const { identity, logoutFailed, message, isBusy, logout } = useAuth()
  const navigate = useNavigate()
  const email = identity?.email ?? ''

  useEffect(() => {
    document.title = 'VMS · Workspace'
    return () => {
      document.title = 'VMS · Sign in'
    }
  }, [])

  async function handleLogout() {
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="min-h-svh bg-[#f5f7f9] px-4 py-4 sm:px-6 lg:px-8">
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
        <div className="flex justify-end">
          <ConnectionStatus />
        </div>

        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
          <div className="flex items-center gap-3">
            <img src="/vms.svg" width="32" height="32" alt="" className="size-8" />
            <div>
              <h1 className="text-xl font-semibold tracking-tight text-foreground">
                {email ? 'Workspace' : 'Sign out'}
              </h1>
              {email && <p className="text-sm text-muted-foreground">{email}</p>}
            </div>
          </div>
          <Button
            type="button"
            disabled={isBusy}
            onClick={handleLogout}
            className="h-10 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
          >
            Sign out
          </Button>
        </header>

        {logoutFailed && (
          <p role="alert" className="rounded-lg bg-(--alert-bg) px-4 py-3 text-sm text-destructive">
            {message}
          </p>
        )}

        {email && (
          <nav aria-label="Workspace navigation" className="flex flex-wrap gap-2 border-b border-border pb-3">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    'rounded-lg px-3 py-1.5 text-sm font-medium no-underline transition-colors',
                    isActive
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        )}

        <main className="min-w-0">
          {email && (
            <TenantProvider key={email}>
              <Outlet />
            </TenantProvider>
          )}
        </main>
      </div>
    </div>
  )
}
