import { useEffect } from 'react'
import { CreditCard, LayoutGrid, LogOut } from 'lucide-react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { ConnectionStatus } from '@/shared/components/feedback/ConnectionStatus'
import { cn } from '@/shared/utils/cn'

export function PlatformLayout() {
  const { identity, canManageBilling, isBusy, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const email = identity?.email ?? ''
  const isPlans = location.pathname.startsWith('/platform/plans')
  const isCompanyDetails = /^\/platform\/companies\/[^/]+/.test(location.pathname)

  useEffect(() => {
    document.title = 'VMS · Platform administration'
    return () => {
      document.title = 'VMS · Sign in'
    }
  }, [])

  async function handleLogout() {
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="grid min-h-svh grid-cols-1 bg-[#f5f7f9] lg:grid-cols-[clamp(14rem,18vw,18rem)_minmax(0,1fr)]">
      <aside className="relative flex flex-col gap-4 overflow-auto bg-[radial-gradient(ellipse_at_0_82%,#19554b_0,transparent_56%),linear-gradient(165deg,#0b3036,#0a292b)] p-4 text-white lg:sticky lg:top-0 lg:h-svh lg:gap-0 lg:px-4 lg:pt-7 lg:pb-4">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-24 hidden h-72 opacity-40 [background:repeating-radial-gradient(ellipse_70%_63%_at_-15%_120%,transparent_0_11px,#90efc258_12px,transparent_13px)] [mask-image:linear-gradient(transparent,#000_60%,transparent)] lg:block"
        />
        <div className="flex items-center gap-2.5 px-2 text-2xl font-bold tracking-[-0.055em]">
          <img src="/vms.svg" width="36" height="36" alt="" className="size-9" />
          VMS
        </div>

        <nav aria-label="Platform" className="relative flex flex-wrap gap-1 lg:mt-12 lg:grid lg:gap-1.5">
          <small className="mx-3 mb-2 hidden text-[0.66rem] font-semibold tracking-[0.16em] text-[#9ec1ba] uppercase lg:block">
            Workspace
          </small>
          <NavLink
            to="/platform/companies"
            className={({ isActive }) =>
              cn(
                'flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium no-underline transition-colors lg:gap-3 lg:px-3.5 lg:py-3.5',
                isActive
                  ? 'bg-[#c9f5da] text-[#0c4039]'
                  : 'text-[#d6e8e5] hover:bg-white/10',
              )
            }
          >
            <LayoutGrid aria-hidden="true" className="hidden size-4 sm:block" />
            Companies
          </NavLink>
          {canManageBilling && (
            <NavLink
              to="/platform/plans"
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium no-underline transition-colors lg:gap-3 lg:px-3.5 lg:py-3.5',
                  isActive
                    ? 'bg-[#c9f5da] text-[#0c4039]'
                    : 'text-[#d6e8e5] hover:bg-white/10',
                )
              }
            >
              <CreditCard aria-hidden="true" className="hidden size-4 sm:block" />
              Plans and pricing
            </NavLink>
          )}
        </nav>

        <footer className="relative flex items-center justify-end lg:mt-auto lg:block lg:border-t lg:border-white/15 lg:pt-5 max-lg:absolute max-lg:top-3 max-lg:right-4">
          <div className="mx-2 mb-2 hidden items-center gap-3 text-sm lg:flex">
            <b className="grid size-9 shrink-0 place-items-center rounded-full bg-[#d5f6e7] text-[#145447]">
              {email.slice(0, 1).toUpperCase()}
            </b>
            <div className="min-w-0 break-words">
              Platform admin
              <small className="mt-0.5 block truncate text-xs text-[#add0c6]">{email}</small>
            </div>
          </div>
          <button
            type="button"
            disabled={isBusy}
            onClick={handleLogout}
            className="flex w-auto items-center gap-2 rounded-xl bg-transparent px-3 py-2.5 text-sm font-medium text-[#d6e8e5] transition-colors hover:bg-white/10 disabled:opacity-50 lg:w-full lg:gap-3 lg:px-3.5 lg:py-3"
          >
            <LogOut aria-hidden="true" className="size-4" />
            Sign out
          </button>
        </footer>
      </aside>

      <div className="min-w-0 px-4 pb-12 sm:px-6 lg:px-[clamp(1.5rem,3vw,4rem)]">
        <header className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-[#dfe5e8] py-4 text-sm text-muted-foreground lg:mb-9 lg:h-[4.5rem] lg:py-0">
          <div className="hidden items-center gap-2 lg:flex">
            Platform administration <span className="text-[#94a3af]">/</span>{' '}
            {isCompanyDetails ? (
              <>
                <Link to="/platform/companies" className="text-muted-foreground no-underline hover:text-foreground">
                  Companies
                </Link>
                <span className="text-[#94a3af]">/</span>
                <strong className="font-medium text-foreground">Details</strong>
              </>
            ) : (
              <strong className="font-medium text-foreground">
                {isPlans ? 'Billing' : 'Companies'}
              </strong>
            )}
          </div>
          <ConnectionStatus className="ml-auto" />
        </header>

        <main className="min-w-0 space-y-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
