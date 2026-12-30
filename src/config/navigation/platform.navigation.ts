import { Building2, Tag } from 'lucide-react'
import type { NavigationItem } from '@/shared/types/layout.types'

export const platformNavigation = [
  { path: '/platform/companies', label: 'Companies', icon: Building2 },
  { path: '/platform/plans', label: 'Plans & Pricing', icon: Tag, requiresBilling: true },
] satisfies readonly NavigationItem[]
