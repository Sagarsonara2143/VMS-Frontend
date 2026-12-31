import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { SessionUnavailable } from '@/features/auth/components/SessionUnavailable'
import { PageLoader } from '@/shared/components/feedback/PageLoader'
import { useAuth } from '../hooks/useAuth'
import { PLATFORM_HOME } from '../navigation'

type ProtectedRouteProps = {
  children: ReactNode
  requireProvider?: boolean
  tenantOnly?: boolean
  forbiddenTo?: string
}

/**
 * Prevents access to protected routes until authentication state resolves.
 * Frontend guards control UI navigation only; backend authorization remains authoritative.
 */
export function ProtectedRoute({
  children,
  requireProvider = false,
  tenantOnly = false,
  forbiddenTo = '/unauthorized',
}: ProtectedRouteProps) {
  const { status, isAuthenticated, isProvider, logout, message } = useAuth()
  const location = useLocation()

  if (status === 'loading') return <PageLoader label="Checking session…" />
  if (status === 'unavailable') return <SessionUnavailable />
  if (status === 'recovery_codes') return <Navigate to="/recovery-codes" replace />
  if (status === 'mfa_required') return <Navigate to="/verify-mfa" replace />
  if (status === 'logout_failed') return <SessionUnavailable title="Sign-out not confirmed"
    description={message || 'Retry sign-out before using another account on this device.'}
    retryLabel="Retry sign out" onRetry={() => { void logout() }} />
  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
  }
  if (requireProvider && !isProvider) {
    return <Navigate to={forbiddenTo} replace />
  }
  if (tenantOnly && isProvider) return <Navigate to={PLATFORM_HOME} replace />

  return <>{children}</>
}
