import type { ReactNode } from 'react'
import { cn } from '@/shared/utils/cn'

export function AppLayout({ collapsed, sidebar, header, children }: {
  collapsed: boolean; sidebar: ReactNode; header: ReactNode; children: ReactNode
}) {
  return (
    <div className={cn('grid min-h-svh grid-cols-1 content-start bg-muted/40 text-foreground transition-[grid-template-columns] duration-150',
      collapsed ? 'lg:grid-cols-[76px_minmax(0,1fr)]' : 'lg:grid-cols-[252px_minmax(0,1fr)]')}>
      {sidebar}
      <div className="min-w-0">
        {header}
        <main className="min-w-0 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  )
}
