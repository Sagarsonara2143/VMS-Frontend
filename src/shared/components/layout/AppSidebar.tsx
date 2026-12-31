import type { ReactNode } from 'react'
import { ChevronLeft, ChevronRight, LogOut, X } from 'lucide-react'
import { Link, matchPath, useLocation } from 'react-router-dom'
import { cn } from '@/shared/utils/cn'
import type { NavigationItem } from '@/shared/types/layout.types'

type Props = {
  collapsed: boolean
  onToggle: () => void
  email: string
  roleLabel: string
  isBusy: boolean
  onLogout: () => void
  navigation: readonly NavigationItem[]
  navigationActions?: ReactNode
  workspaceLabel?: string
  activePath?: string
  onNavigate?: (path: string) => void
  onClose?: () => void
}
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


export function AppSidebar({ collapsed, onToggle, email, roleLabel, isBusy, onLogout, navigation, navigationActions, workspaceLabel = 'Platform', activePath, onNavigate, onClose }: Props) {
  const { pathname } = useLocation()
  const isActive = (path: string, end?: boolean) => activePath !== undefined
    ? activePath === path
    : !!matchPath({ path, end: end ?? false }, pathname)
  return (
      <aside className="relative z-20 flex h-full min-h-0 flex-col bg-[#0b362c] text-white lg:sticky lg:top-0 lg:h-svh">
        {/* Centered Edge Toggle */}
        <button
          type="button"
          onClick={onToggle}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="hidden size-7 place-items-center rounded-full border border-slate-200/90 bg-white text-[#0b362c] shadow-sm transition-transform hover:scale-105 hover:bg-emerald-50 lg:absolute lg:top-1/2 lg:-right-3.5 lg:z-30 lg:grid lg:-translate-y-1/2"
        >
          {collapsed ? <ChevronRight className="size-4" /> : <ChevronLeft className="size-4" />}
        </button>

        {/* Brand */}
        <div
          className={cn(
            'flex h-[68px] shrink-0 items-center justify-between gap-3 border-b border-white/10 px-4',
            collapsed && 'lg:justify-center lg:px-0',
          )}
        >
          <div className="flex min-w-0 items-center gap-3">
            <VmsMark />
            <div className={cn('min-w-0', collapsed && 'lg:hidden')}>
              <div className="text-[15px] leading-tight font-semibold tracking-tight text-white">
                VMS
              </div>
              <p className="truncate text-xs text-emerald-100/70">{roleLabel}</p>
            </div>
          </div>

          {onClose && <button
            type="button"
            aria-label="Close navigation"
            onClick={onClose}
            className="rounded-lg p-2 text-emerald-100/80 transition-colors hover:bg-white/10 hover:text-white disabled:opacity-50 lg:hidden"
          >
            <X className="size-4" aria-hidden="true" />
          </button>}
        </div>

        {/* Navigation */}
        <nav
          aria-label={workspaceLabel}
          className="flex min-h-0 flex-1 flex-col items-stretch gap-1.5 overflow-y-auto px-3 py-5 lg:overflow-visible"
        >
          {navigation.map(({ path, label, icon: Icon, end }) => (
            <div key={path} className="group/nav relative shrink-0 lg:shrink">
              <Link
                to={path}
                aria-current={isActive(path, end) ? 'page' : undefined}
                onClick={event => {
                  if (!event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) onNavigate?.(path)
                }}
                aria-label={collapsed ? label : undefined}
                className={
                  cn(
                    'relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium whitespace-nowrap transition-colors',
                    collapsed && 'lg:mx-auto lg:size-11 lg:justify-center lg:px-0',
                    isActive(path, end)
                      ? 'bg-white/12 text-white before:hidden lg:before:absolute lg:before:top-2 lg:before:bottom-2 lg:before:left-0 lg:before:w-1 lg:before:rounded-r lg:before:bg-emerald-400 lg:before:content-[""]'
                      : 'text-emerald-50/75 hover:bg-white/8 hover:text-white',
                  )
                }
              >
                <Icon className="size-[18px] shrink-0" aria-hidden="true" />
                <span className={cn('truncate', collapsed && 'lg:hidden')}>{label}</span>
              </Link>
              <SidebarTooltip label={label} show={collapsed} />
            </div>
          ))}

          {navigationActions && <div className={cn('shrink-0', collapsed && 'lg:[&_button]:mx-auto lg:[&_button]:size-11 lg:[&_button]:justify-center lg:[&_button]:px-0 lg:[&_[data-action-label]]:hidden')}>
            {navigationActions}
          </div>}

        </nav>

        {/* Desktop Footer */}
        <footer
          className={cn(
            'mt-auto flex shrink-0 items-center gap-3 border-t border-white/10 bg-[#082b23]/60 px-3.5 py-3.5',
            collapsed && 'flex-col gap-2.5 px-2',
          )}
        >
          <div className="group/nav relative flex items-center">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-emerald-300/20 text-sm font-semibold text-emerald-200">
              {email.slice(0, 1).toUpperCase() || 'U'}
            </span>
            <SidebarTooltip label={email || roleLabel} show={collapsed} />
          </div>

          <div className={cn('min-w-0 flex-1', collapsed && 'hidden')}>
            <p title={email} className="truncate text-[13px] font-medium text-white">
              {email}
            </p>
            <p className="text-xs text-emerald-100/65">{roleLabel}</p>
          </div>

          <div className="group/nav relative flex items-center">
            <button
              type="button"
              aria-label="Sign out"
              disabled={isBusy}
              onClick={onLogout}
              className="flex shrink-0 items-center justify-center rounded-lg p-2 text-emerald-100/75 transition-colors hover:bg-rose-500/20 hover:text-rose-100 disabled:opacity-50"
            >
              <LogOut className="size-[18px]" aria-hidden="true" />
            </button>
            <SidebarTooltip label="Sign out" show={collapsed} />
          </div>
        </footer>
      </aside>

  )
}
