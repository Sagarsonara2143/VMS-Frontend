import { useEffect, useEffectEvent, useId, useState, type ComponentProps, type ReactNode } from 'react'
import { Menu } from 'lucide-react'
import { AppLayout } from './AppLayout'
import { AppSidebar } from './AppSidebar'
import { AppHeader } from './AppHeader'
import type { BreadcrumbItem } from '@/shared/types/layout.types'
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '../ui/dialog'
import { Button } from '../ui/button'

type Props = Omit<ComponentProps<typeof AppSidebar>, 'collapsed' | 'onToggle' | 'onClose'> & {
  storageKey: string
  breadcrumbs: readonly BreadcrumbItem[]
  headerActions?: ReactNode
  children: ReactNode
}

export function WorkspaceShell({ storageKey, breadcrumbs, headerActions, children, ...sidebar }: Props) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const drawerId = useId()
  const [collapsed, setCollapsed] = useState(() => {
    try { return localStorage.getItem(storageKey) === 'true' } catch { return false }
  })

  const closeMobile = useEffectEvent(() => setMobileOpen(false))
  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 1024px)')
    function resize() { if (desktop.matches) closeMobile() }
    desktop.addEventListener('change', resize)
    return () => desktop.removeEventListener('change', resize)
  }, [])

  function toggleSidebar() {
    setCollapsed(previous => {
      const next = !previous
      try { localStorage.setItem(storageKey, String(next)) } catch { /* Storage may be unavailable. */ }
      return next
    })
  }

  return <Dialog open={mobileOpen} onOpenChange={setMobileOpen}>
    <AppLayout collapsed={collapsed}
      sidebar={<div className="hidden lg:block">{!mobileOpen && <AppSidebar {...sidebar} collapsed={collapsed} onToggle={toggleSidebar} />}</div>}
      header={<AppHeader breadcrumbs={breadcrumbs} actions={headerActions} leading={
        <DialogTrigger asChild><Button type="button" variant="ghost" size="icon" className="shrink-0 lg:hidden"
          aria-label="Open navigation" aria-controls={drawerId} aria-expanded={mobileOpen}><Menu aria-hidden="true" /></Button></DialogTrigger>
      } />}>
      {children}
    </AppLayout>
    <DialogContent id={drawerId} showCloseButton={false}
      className="top-0! left-0! h-dvh max-h-dvh w-[min(20rem,90vw)] max-w-none translate-x-0! translate-y-0! gap-0 overflow-hidden rounded-none p-0 sm:max-w-none">
      <DialogTitle className="sr-only">{sidebar.workspaceLabel ?? 'Platform'} navigation</DialogTitle>
      <DialogDescription className="sr-only">Choose a page or manage your account.</DialogDescription>
      <AppSidebar {...sidebar} collapsed={false} onToggle={toggleSidebar} onClose={() => setMobileOpen(false)}
        onNavigate={path => { setMobileOpen(false); sidebar.onNavigate?.(path) }}
        onLogout={() => { setMobileOpen(false); sidebar.onLogout() }} />
    </DialogContent>
  </Dialog>
}
