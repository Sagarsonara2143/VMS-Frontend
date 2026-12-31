import type { ReactNode } from 'react'

type PageHeaderProps = {
  title: string
  description: string
  actions?: ReactNode
}

export function PageHeader({ title, description, actions }: PageHeaderProps) {
  return (
    <header className="mb-6 flex min-w-0 flex-col gap-4 lg:flex-row lg:flex-wrap lg:items-center lg:justify-between">
      <div className="min-w-0">
        <h1 className="wrap-anywhere text-2xl font-semibold tracking-tight text-foreground">{title}</h1>
        <p className="mt-1 wrap-anywhere text-sm text-muted-foreground">{description}</p>
      </div>
      {actions && <div className="min-w-0 max-w-full">{actions}</div>}
    </header>
  )
}
