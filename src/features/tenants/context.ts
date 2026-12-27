import { createContext, useContext } from 'react'
import type { Company } from './directory'

export const TenantContext = createContext<{
  selected: Company | null
  choose: (id: string) => void
  pending: boolean
  error: string
} | null>(null)

export function useTenant() {
  const context = useContext(TenantContext)
  if (!context) throw new Error('TenantProvider required')
  return context
}
