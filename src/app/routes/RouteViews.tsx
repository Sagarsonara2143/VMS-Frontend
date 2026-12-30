import { useEffect } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { SessionUnavailable } from '@/features/auth/components/SessionUnavailable'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { LoginPage } from '@/features/auth/pages/LoginPage'
import { RecoveryCodesPage } from '@/features/auth/pages/RecoveryCodesPage'
import { RecoveryPage } from '@/features/auth/pages/RecoveryPage'
import { VerifyMfaPage } from '@/features/auth/pages/VerifyMfaPage'
import { ChoosePlanPage } from '@/features/billing/pages/ChoosePlanPage'
import { RegistrationPage } from '@/features/tenants/pages/RegistrationPage'
import { PageLoader } from '@/shared/components/feedback/PageLoader'
import { getPaymentToken } from './paymentLink'

function safeInternalPath(value: unknown): string | null {
  if (typeof value !== 'string') return null
  if (!value.startsWith('/') || value.startsWith('//')) return null
  return value
}

export function HomeRedirect() {
  const { status, isProvider } = useAuth()

  if (status === 'loading') return <PageLoader label="Checking session…" />
  if (status === 'unavailable') return <SessionUnavailable />
  if (status === 'recovery_codes') return <Navigate to="/recovery-codes" replace />
  if (status === 'mfa_required') return <Navigate to="/verify-mfa" replace />
  if (status === 'authenticated') {
    return <Navigate to={isProvider ? '/platform/companies' : '/workspace'} replace />
  }
  return <Navigate to="/login" replace />
}

export function LoginRoute() {
  const { status, isProvider } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    document.title = 'VMS · Sign in'
  }, [])

  if (status === 'unavailable') return <SessionUnavailable />
  if (status === 'recovery_codes') return <Navigate to="/recovery-codes" replace />
  if (status === 'mfa_required') return <Navigate to="/verify-mfa" replace />
  if (status === 'authenticated') {
    const requested = safeInternalPath((location.state as { from?: unknown } | null)?.from)
    const fallback = isProvider ? '/platform/companies' : '/workspace'
    return <Navigate to={requested ?? fallback} replace />
  }

  return (
    <LoginPage
      onForgotPassword={() => navigate('/forgot-password')}
      onRegister={() => navigate('/register')}
    />
  )
}

export function RegisterRoute() {
  const navigate = useNavigate()
  useEffect(() => {
    document.title = 'VMS · Register your company'
  }, [])
  return <RegistrationPage back={() => navigate('/login')} />
}

export function RecoveryRoute() {
  const navigate = useNavigate()
  useEffect(() => {
    document.title = 'VMS · Account recovery'
  }, [])
  return <RecoveryPage back={() => navigate('/login', { replace: true })} />
}

export function VerifyMfaRoute() {
  const { status } = useAuth()
  if (status === 'loading') return <PageLoader label="Checking session…" />
  if (status === 'recovery_codes') return <Navigate to="/recovery-codes" replace />
  if (status !== 'mfa_required') return <Navigate to="/login" replace />
  return <VerifyMfaPage />
}

export function RecoveryCodesRoute() {
  const { status } = useAuth()
  if (status === 'loading') return <PageLoader label="Checking session…" />
  if (status !== 'recovery_codes') return <Navigate to="/" replace />
  return <RecoveryCodesPage />
}

export function SubscribeRoute() {
  return <ChoosePlanPage token={getPaymentToken()} />
}
