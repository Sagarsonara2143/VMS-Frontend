import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { ApiError } from '@/shared/services/api/client'
import {
  onSessionExpired,
  profile,
  signIn as signInRequest,
  signOut as signOutRequest,
  verifyFactor,
  type Challenge,
} from '../session'
import type { AuthProfile, AuthStatus, LoginCredentials } from '../types/auth.types'
import { AuthContext } from './AuthContext'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [identity, setIdentity] = useState<AuthProfile | null>(null)
  const [pendingChallenge, setPendingChallenge] = useState<Challenge | null>(null)
  const [recoveryCodes, setRecoveryCodes] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isBusy, setIsBusy] = useState(false)
  const [offline, setOffline] = useState(false)
  const [logoutFailed, setLogoutFailed] = useState(false)
  const [message, setMessage] = useState('')
  const [attempt, setAttempt] = useState(0)
  const actionRef = useRef(false)

  useEffect(() => {
    return onSessionExpired(() => {
      setIdentity(null)
      setPendingChallenge(null)
      setRecoveryCodes([])
      setLogoutFailed(false)
      setMessage('Your session has expired. Sign in again.')
    })
  }, [])

  useEffect(() => {
    let active = true
    profile()
      .then(
        (user) => {
          if (!active) return
          setIdentity(user)
          setOffline(false)
        },
        (error: unknown) => {
          if (!active) return
          if (!(error instanceof ApiError && error.status === 401)) {
            setOffline(true)
          }
        },
      )
      .finally(() => {
        if (!active) return
        setIsLoading(false)
        setIsBusy(false)
      })
    return () => {
      active = false
    }
  }, [attempt])

  const clearMessage = useCallback(() => setMessage(''), [])

  const signIn = useCallback(async (credentials: LoginCredentials) => {
    if (actionRef.current) return
    actionRef.current = true
    setIsBusy(true)
    setMessage('')
    try {
      const result = await signInRequest(credentials)
      if ('challenge' in result) {
        setPendingChallenge(result)
      } else {
        setPendingChallenge(null)
        setRecoveryCodes([])
        setIdentity(result)
      }
    } finally {
      actionRef.current = false
      setIsBusy(false)
    }
  }, [])

  const verifyMfa = useCallback(async (code: string) => {
    if (actionRef.current || !pendingChallenge) return
    actionRef.current = true
    setIsBusy(true)
    setMessage('')
    try {
      const backup = await verifyFactor(pendingChallenge.challenge, code)
      setPendingChallenge(null)
      if (backup.length > 0) {
        setRecoveryCodes(backup)
      } else {
        setIdentity(await profile())
      }
    } finally {
      actionRef.current = false
      setIsBusy(false)
    }
  }, [pendingChallenge])

  const cancelChallenge = useCallback(() => {
    setPendingChallenge(null)
    setMessage('')
  }, [])

  const acknowledgeRecoveryCodes = useCallback(() => {
    setRecoveryCodes([])
    setIsLoading(true)
    setIsBusy(true)
    setMessage('')
    setAttempt((previous) => previous + 1)
  }, [])

  const retrySession = useCallback(() => {
    setOffline(false)
    setIsLoading(true)
    setIsBusy(true)
    setMessage('')
    setAttempt((previous) => previous + 1)
  }, [])

  const logout = useCallback(async () => {
    if (actionRef.current) return
    actionRef.current = true
    setIsBusy(true)
    setIdentity(null)
    setPendingChallenge(null)
    setRecoveryCodes([])
    setLogoutFailed(true)
    setMessage('')
    try {
      await signOutRequest()
      setLogoutFailed(false)
    } catch {
      setMessage('Sign-out could not be confirmed. Retry before leaving this device.')
    } finally {
      actionRef.current = false
      setIsBusy(false)
    }
  }, [])

  const status: AuthStatus = useMemo(() => {
    if (recoveryCodes.length > 0) return 'recovery_codes'
    if (pendingChallenge) return 'mfa_required'
    if (offline) return 'unavailable'
    if (logoutFailed) return 'logout_failed'
    if (identity) return 'authenticated'
    if (isLoading) return 'loading'
    return 'unauthenticated'
  }, [identity, isLoading, logoutFailed, offline, pendingChallenge, recoveryCodes.length])

  const value = useMemo(
    () => ({
      identity,
      status,
      isAuthenticated: Boolean(identity),
      isProvider: identity?.can_manage_companies === true,
      canManageBilling: identity?.can_manage_billing === true,
      isLoading,
      isBusy,
      offline,
      logoutFailed,
      pendingChallenge,
      recoveryCodes,
      message,
      setMessage,
      clearMessage,
      signIn,
      verifyMfa,
      cancelChallenge,
      acknowledgeRecoveryCodes,
      retrySession,
      logout,
    }),
    [
      identity,
      status,
      isLoading,
      isBusy,
      offline,
      logoutFailed,
      pendingChallenge,
      recoveryCodes,
      message,
      clearMessage,
      signIn,
      verifyMfa,
      cancelChallenge,
      acknowledgeRecoveryCodes,
      retrySession,
      logout,
    ],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
