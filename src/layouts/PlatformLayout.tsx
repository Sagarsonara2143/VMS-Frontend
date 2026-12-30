import { useEffect, useState } from 'react'
import {
  Activity,
  Building2,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  LogOut,
  Tag,
} from 'lucide-react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { ConnectionStatus } from '@/shared/components/feedback/ConnectionStatus'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '@/shared/components/ui/dialog'
import { cn } from '@/shared/utils/cn'

const SIDEBAR_STORAGE_KEY = 'vms-platform-sidebar-collapsed'

function VmsMark() {
  return (
    <div className="grid size-9 shrink-0 place-items-center rounded-xl bg-emerald-400/15 ring-1 ring-emerald-300/30">
      <svg
        viewBox="0 0 24 24"
        className="size-5 text-emerald-300"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M4.5 6.5L10.8 18H13.2L19.5 6.5H16.1L12 14.3L7.9 6.5H4.5Z"
          fill="currentColor"
        />
        <path
          d="M15.5 6.5L18.5 11.8L20.5 8.2"
          stroke="white"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  )
}

function SidebarTooltip({ label, show }: { label: string; show: boolean }) {
  if (!show) return null

  return (
    <span
      role="tooltip"
      className="pointer-events-none invisible absolute top-1/2 left-full z-50 ml-3 hidden -translate-y-1/2 items-center rounded-md border border-emerald-200/15 bg-[#06221b] px-2.5 py-1.5 text-xs font-medium whitespace-nowrap text-emerald-50 opacity-0 shadow-xl transition-opacity duration-150 group-hover/nav:visible group-hover/nav:opacity-100 lg:flex"
    >
      <span className="absolute -left-1 size-2 rotate-45 border-b border-l border-emerald-200/15 bg-[#06221b]" />
      <span className="relative">{label}</span>
    </span>
  )
}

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
  const initial = email.slice(0, 1).toUpperCase() || 'P'
  const isPlans = location.pathname.startsWith('/platform/plans')
  const isCompanyDetails = /^\/platform\/companies\/[^/]+/.test(location.pathname)
  const currentPageLabel = isCompanyDetails
    ? companyName || 'Company details'
    : isPlans
      ? 'Plans & Pricing'
      : 'Companies'

  const navigation = [
    { path: '/platform/companies', label: 'Companies', icon: Building2 },
    ...(canManageBilling
      ? [{ path: '/platform/plans', label: 'Plans & Pricing', icon: Tag }]
      : []),
  ]

  useEffect(() => {
    document.title = 'VMS · Platform administration'
    return () => {
      document.title = 'VMS · Sign in'
    }
  }, [])

  function handleToggleCollapse() {
    setCollapsed((prev) => {
      const next = !prev
      try {
        localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next))
      } catch {
        // Ignore storage errors
      }
      return next
    })
  }

  async function handleLogout() {
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <div
      className={cn(
        'grid min-h-svh grid-cols-1 content-start overflow-x-clip bg-[#F4F7F6] text-slate-950 transition-[grid-template-columns] duration-150',
        collapsed ? 'lg:grid-cols-[76px_minmax(0,1fr)]' : 'lg:grid-cols-[252px_minmax(0,1fr)]',
      )}
    >
      {/* Sidebar */}
      <aside className="relative z-20 flex flex-col bg-[#0b362c] text-white lg:sticky lg:top-0 lg:h-svh">
        {/* Centered Edge Toggle */}
        <button
          type="button"
          onClick={handleToggleCollapse}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="hidden size-7 place-items-center rounded-full border border-slate-200/90 bg-white text-[#0b362c] shadow-sm transition-transform hover:scale-105 hover:bg-emerald-50 lg:absolute lg:top-1/2 lg:-right-3.5 lg:z-30 lg:grid lg:-translate-y-1/2"
        >
          {collapsed ? <ChevronRight className="size-4" /> : <ChevronLeft className="size-4" />}
        </button>

        {/* Brand */}
        <div
          className={cn(
            'flex h-[68px] items-center justify-between gap-3 border-b border-white/10 px-4',
            collapsed && 'lg:justify-center lg:px-0',
          )}
        >
          <div className="flex min-w-0 items-center gap-3">
            <VmsMark />
            <div className={cn('min-w-0', collapsed && 'lg:hidden')}>
              <div className="text-[15px] leading-tight font-semibold tracking-tight text-white">
                VMS
              </div>
              <p className="truncate text-xs text-emerald-100/70">Platform Admin</p>
            </div>
          </div>

          {/* Mobile Logout */}
          <button
            type="button"
            aria-label="Sign out"
            disabled={isBusy}
            onClick={handleLogout}
            className="rounded-lg p-2 text-emerald-100/80 transition-colors hover:bg-white/10 hover:text-white disabled:opacity-50 lg:hidden"
          >
            <LogOut className="size-4" aria-hidden="true" />
          </button>
        </div>

        {/* Navigation */}
        <nav
          aria-label="Platform"
          className="flex items-center gap-1.5 overflow-x-auto px-3 py-2.5 lg:flex-col lg:items-stretch lg:overflow-visible lg:px-3 lg:pt-5"
        >
          <span
            className={cn(
              'mb-1 hidden px-3 text-[11px] font-semibold tracking-wider text-emerald-100/55 uppercase lg:block',
              collapsed && 'lg:hidden',
            )}
          >
            Platform
          </span>

          {navigation.map(({ path, label, icon: Icon }) => (
            <div key={path} className="group/nav relative shrink-0 lg:shrink">
              <NavLink
                to={path}
                aria-label={collapsed ? label : undefined}
                className={({ isActive }) =>
                  cn(
                    'relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium whitespace-nowrap transition-colors',
                    collapsed && 'lg:mx-auto lg:size-11 lg:justify-center lg:px-0',
                    isActive
                      ? 'bg-white/12 text-white before:hidden lg:before:absolute lg:before:top-2 lg:before:bottom-2 lg:before:left-0 lg:before:w-1 lg:before:rounded-r lg:before:bg-emerald-400 lg:before:content-[""]'
                      : 'text-emerald-50/75 hover:bg-white/8 hover:text-white',
                  )
                }
              >
                <Icon className="size-[18px] shrink-0" aria-hidden="true" />
                <span className={cn('truncate', collapsed && 'lg:hidden')}>{label}</span>
              </NavLink>
              <SidebarTooltip label={label} show={collapsed} />
            </div>
          ))}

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
                  <Activity className="size-[18px]" aria-hidden="true" />
                  <span className="absolute -top-0.5 -right-0.5 size-2 rounded-full bg-emerald-400 ring-2 ring-[#0b362c]" />
                </span>
                <span className={cn('truncate', collapsed && 'lg:hidden')}>System Health</span>
              </DialogTrigger>
              <SidebarTooltip label="System Health" show={collapsed} />
            </div>
            <DialogContent>
              <DialogTitle>System health</DialogTitle>
              <DialogDescription>Current API and database connectivity</DialogDescription>
              <ConnectionStatus />
            </DialogContent>
          </Dialog>
        </nav>

        {/* Desktop Footer */}
        <footer
          className={cn(
            'mt-auto hidden items-center gap-3 border-t border-white/10 bg-[#082b23]/60 px-3.5 py-3.5 lg:flex',
            collapsed && 'flex-col gap-2.5 px-2',
          )}
        >
          <div className="group/nav relative flex items-center">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-emerald-300/20 text-sm font-semibold text-emerald-200">
              {initial}
            </span>
            <SidebarTooltip label={email || 'Platform Admin'} show={collapsed} />
          </div>

          <div className={cn('min-w-0 flex-1', collapsed && 'hidden')}>
            <p title={email} className="truncate text-[13px] font-medium text-white">
              {email}
            </p>
            <p className="text-xs text-emerald-100/65">Platform Admin</p>
          </div>

          <div className="group/nav relative flex items-center">
            <button
              type="button"
              aria-label="Sign out"
              disabled={isBusy}
              onClick={handleLogout}
              className="flex shrink-0 items-center justify-center rounded-lg p-2 text-emerald-100/75 transition-colors hover:bg-rose-500/20 hover:text-rose-100 disabled:opacity-50"
            >
              <LogOut className="size-[18px]" aria-hidden="true" />
            </button>
            <SidebarTooltip label="Sign out" show={collapsed} />
          </div>
        </footer>
      </aside>

      {/* Main Content */}
      <div className="min-w-0">
        <header className="sticky top-0 z-10 flex h-[68px] items-center gap-2 border-b border-slate-200/80 bg-white/90 px-4 text-slate-600 backdrop-blur-md sm:px-6">
          <nav aria-label="Breadcrumb" className="min-w-0 text-[15px] font-medium">
            <ol className="flex items-center gap-1.5 sm:gap-2">
              <li className={isCompanyDetails ? 'hidden sm:block' : undefined}>
                <Link
                  to="/platform"
                  className="rounded-md px-1.5 py-1 text-slate-500 transition-colors hover:bg-slate-100 hover:text-[#0b362c]"
                >
                  Platform Admin
                </Link>
              </li>

              {isCompanyDetails && (
                <li className="flex items-center gap-2">
                  <ChevronRight className="hidden size-4 text-slate-400 sm:block" aria-hidden="true" />
                  <Link
                    to="/platform/companies"
                    className="rounded-md px-1.5 py-1 text-slate-500 transition-colors hover:bg-slate-100 hover:text-[#0b362c]"
                  >
                    Companies
                  </Link>
                </li>
              )}

              <li className="flex min-w-0 items-center gap-1.5 font-semibold text-slate-900 sm:gap-2">
                <ChevronRight className="size-4 shrink-0 text-slate-400" aria-hidden="true" />
                <span className="truncate" aria-current="page">
                  {currentPageLabel}
                </span>
              </li>
            </ol>
          </nav>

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
        </header>

        <main className="min-w-0 p-4 sm:p-6">
          <Outlet context={setCompanyName} />
        </main>
      </div>
    </div>
  )
}