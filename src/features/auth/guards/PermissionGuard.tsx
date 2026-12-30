import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { can, type Permission } from '@/features/roles/access'
import { useAuth } from '../hooks/useAuth'

type PermissionGuardProps = {
  children: ReactNode
  fallback?: ReactNode
  redirectTo?: string
  requireProvider?: boolean
  requireBilling?: boolean
  permission?: Permission
  grants?: Permission[]
}

/**
 * Guards UI branches based on existing provider flags or tenant permission grants.
 * Never replaces backend authorization.
 */
export function PermissionGuard({
  children,
  fallback = null,
  redirectTo,
  requireProvider = false,
  requireBilling = false,
  permission,
  grants = [],
}: PermissionGuardProps) {
  const { isAuthenticated, isProvider, canManageBilling } = useAuth()

  const allowed =
    isAuthenticated &&
    (!requireProvider || isProvider) &&
    (!requireBilling || canManageBilling) &&
    (!permission || can(grants, permission))

  if (!allowed) {
    return redirectTo ? <Navigate to={redirectTo} replace /> : <>{fallback}</>
  }

  return <>{children}</>
}
