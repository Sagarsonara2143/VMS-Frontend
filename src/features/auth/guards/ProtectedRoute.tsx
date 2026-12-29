import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { SessionUnavailable } from '@/features/auth/components/SessionUnavailable'
import { PageLoader } from '@/shared/components/feedback/PageLoader'
import { useAuth } from '../hooks/useAuth'

type ProtectedRouteProps = {
  children: ReactNode
  requireProvider?: boolean
  forbiddenTo?: string
}

/**
 * Prevents access to protected routes until authentication state resolves.
 * Frontend guards control UI navigation only; backend authorization remains authoritative.
 */
export function ProtectedRoute({
  children,
  requireProvider = false,
  forbiddenTo = '/unauthorized',
}: ProtectedRouteProps) {
  const { status, isAuthenticated, isProvider } = useAuth()
  const location = useLocation()

  if (status === 'loading') return <PageLoader label="Checking session…" />
  if (status === 'unavailable') return <SessionUnavailable />
  if (status === 'recovery_codes') return <Navigate to="/recovery-codes" replace />
  if (status === 'mfa_required') return <Navigate to="/verify-mfa" replace />
  if (status === 'logout_failed') return <Navigate to="/workspace" replace />
  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }
  if (requireProvider && !isProvider) {
    return <Navigate to={forbiddenTo} replace />
  }

  return <>{children}</>
}
