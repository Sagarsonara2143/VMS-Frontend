import type { Challenge, profile } from '../session'

export type AuthProfile = Awaited<ReturnType<typeof profile>>

export type LoginCredentials = {
  email: string
  password: string
  enroll?: boolean
}

export type AuthStatus =
  | 'loading'
  | 'authenticated'
  | 'unauthenticated'
  | 'mfa_required'
  | 'recovery_codes'
  | 'unavailable'
  | 'logout_failed'

export type AuthContextValue = {
  identity: AuthProfile | null
  status: AuthStatus
  isAuthenticated: boolean
  isProvider: boolean
  canManageBilling: boolean
  isLoading: boolean
  isBusy: boolean
  offline: boolean
  logoutFailed: boolean
  pendingChallenge: Challenge | null
  recoveryCodes: string[]
  message: string
  setMessage: (value: string) => void
  clearMessage: () => void
  signIn: (credentials: LoginCredentials) => Promise<void>
  verifyMfa: (code: string) => Promise<void>
  cancelChallenge: () => void
  acknowledgeRecoveryCodes: () => void
  retrySession: () => void
  logout: () => Promise<void>
}
