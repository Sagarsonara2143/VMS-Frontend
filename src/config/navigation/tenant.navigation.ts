import { LayoutGrid, CreditCard, FileText } from 'lucide-react'
import type { NavigationItem } from '@/shared/types/layout.types'

export const tenantNavigation = [
  { path: '/workspace', label: 'Overview', icon: LayoutGrid, end: true },
  { path: '/workspace/applications', label: 'Company applications', icon: FileText },
  { path: '/workspace/subscription', label: 'Billing', icon: CreditCard },
] satisfies readonly NavigationItem[]
