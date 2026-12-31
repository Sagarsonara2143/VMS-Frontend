import type { ReactNode } from 'react'
import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { BreadcrumbItem } from '@/shared/types/layout.types'

export function AppHeader({ breadcrumbs, actions, leading }: { breadcrumbs: readonly BreadcrumbItem[]; actions?: ReactNode; leading?: ReactNode }) {
  return (
    <header className="sticky top-0 z-10 flex min-h-[68px] items-center justify-between gap-3 border-b border-border bg-card/90 px-4 backdrop-blur-md sm:px-6">
      {leading}
      <nav aria-label="Breadcrumb" className="mr-auto min-w-0 flex-1 text-sm font-medium">
        <ol className="flex flex-wrap items-center gap-2">
          {breadcrumbs.map((item, index) => (
            <li key={item.path ?? item.label} className="flex min-w-0 items-center gap-2">
              {index > 0 && <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />}
              {item.path ? <Link to={item.path} className="min-w-0 wrap-anywhere rounded-md px-1.5 py-1 text-muted-foreground hover:bg-muted hover:text-primary">{item.label}</Link>
                : <span aria-current="page" className="min-w-0 wrap-anywhere font-semibold text-foreground">{item.label}</span>}
            </li>
          ))}
        </ol>
      </nav>
      {actions && <div className="min-w-0 max-w-[40%] shrink-0">{actions}</div>}
    </header>
  )
}
