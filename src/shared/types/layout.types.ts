import type { LucideIcon } from 'lucide-react'

export type NavigationItem = {
  path: string
  label: string
  icon: LucideIcon
  end?: boolean
  requiresBilling?: boolean
  children?: readonly NavigationItem[]
}

export type BreadcrumbItem = { label: string; path?: string }
