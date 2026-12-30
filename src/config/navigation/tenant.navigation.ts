import { Building2, CreditCard, FileText } from 'lucide-react'
import type { NavigationItem } from '@/shared/types/layout.types'

export const tenantNavigation = [
  { path: '/workspace', label: 'Companies', icon: Building2, end: true },
  { path: '/workspace/applications', label: 'Company applications', icon: FileText },
  { path: '/workspace/subscription', label: 'Billing', icon: CreditCard },
] satisfies readonly NavigationItem[]
