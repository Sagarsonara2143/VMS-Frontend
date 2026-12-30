import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

export type NavigationItem = {
  path: string
  label: string
  icon: LucideIcon
  end?: boolean
  requiresBilling?: boolean
  children?: readonly NavigationItem[]
}

export type BreadcrumbItem = { label: string; path?: string }

export type AppLayoutConfig = {
  workspaceLabel: string
  roleLabel: string
  navigation: readonly NavigationItem[]
  breadcrumbs: readonly BreadcrumbItem[]
  storageKey: string
  headerActions?: ReactNode
  footerActions?: ReactNode
}

export type CompanyBreadcrumbContext = (name: string) => void
