import { ApiError, browserPost, isEmptyData, requestJson } from '../../shared/services/api/client.ts'
import { withApiNotifications } from '../../shared/services/api/notifications.ts'

type Profile = { email: string; can_manage_companies: boolean; can_manage_billing: boolean }
type Login = { email: string; password: string; enroll?: boolean }
export type Challenge = { challenge: string; setup_key?: string }
export type ResetProof = { invitation?: boolean; uid: string; token: string }
type Session = { access: string; refresh: string; recovery_codes?: string[] }
let access: string | undefined
let account: string | undefined
let generation = 0
let refreshing: Promise<void> | undefined

function hasText<K extends string>(key: K) {
  return (value: unknown): value is Record<K, string> =>
    !!value && typeof value === 'object' && key in value &&
    typeof Reflect.get(value, key) === 'string' && Reflect.get(value, key).length > 0
}

async function write<T>(
  action: 'login' | 'logout' | 'refresh' | 'mfa/verify' | 'forgot-password' | 'reset-password' | 'accept-invitation',
  validate: (value: unknown) => value is T,
  body?: Record<string, string | boolean>,
): Promise<T> {
  return browserPost('auth/' + action + '/', validate, body)
}

const expiryListeners = new Set<() => void>()

export function onSessionExpired(listener: () => void) {
  expiryListeners.add(listener)
  return () => { expiryListeners.delete(listener) }
}

function expire(version: number) {
  if (version !== generation) return
  const signedIn = !!account
  generation++
  access = undefined
  account = undefined
  if (signedIn) expiryListeners.forEach(listener => listener())
}

function refresh() {
  if (!refreshing) {
    const version = generation
    refreshing = write('refresh', isSession).then(async (pair) => {
      // A different tab may have replaced the cookie with another account's session.
      if (account && version === generation) {
        const owner = await requestJson('auth/me/', hasText('email'), new AbortController().signal,
          { headers: { Authorization: 'Bearer ' + pair.access } })
        if (owner.email !== account) throw new ApiError(401)
      }
      if (version === generation) access = pair.access
    }).catch((error: unknown) => {
      if (error instanceof ApiError && error.status === 401) expire(version)
      throw error
    }).finally(() => { refreshing = undefined })
  }
  return refreshing
}

async function sendAuthenticatedRequest<T>(
  path: string,
  validate: (value: unknown) => value is T,
  signal: AbortSignal,
  write?: { method: 'POST' | 'PATCH'; body: string; timeoutMs?: number },
): Promise<T> {
  signal.throwIfAborted()
  const version = generation
  if (!access) await refresh()
  for (let attempt = 0; attempt < 2; attempt++) {
    if (!access || version !== generation) throw new ApiError(401)
    signal.throwIfAborted()
    const token = access
    const headers = { Authorization: 'Bearer ' + token, ...(write && { 'Content-Type': 'application/json' }) }
    try {
      const result = await requestJson(path, validate, signal, { ...write, headers, notification: false })
      if (version !== generation) throw new ApiError(401)
      return result
    } catch (error) {
      signal.throwIfAborted()
      if (!(error instanceof ApiError) || error.status !== 401 || version !== generation) throw error
      // Only retry a write rejected by Django authentication before dispatch.
      if (write && error.code !== 'unauthorized') throw error
      if (attempt) {
        expire(version)
        throw error
      }
      if (access === token) access = undefined
      if (!access) await refresh()
    }
  }
  throw new ApiError(401)
}

function authenticatedRequest<T>(
  path: string,
  validate: (value: unknown) => value is T,
  signal: AbortSignal,
  write?: { method: 'POST' | 'PATCH'; body: string; timeoutMs?: number },
) {
  // Notify only after authentication recovery has resolved the logical request.
  return withApiNotifications(path, write?.method ?? 'GET',
    () => sendAuthenticatedRequest(path, validate, signal, write), signal)
}

export function authenticatedGet<T>(
  path: string, validate: (value: unknown) => value is T, signal: AbortSignal,
) {
  return authenticatedRequest(path, validate, signal)
}

export async function profile(): Promise<Profile> {
  const version = generation
  const user = await authenticatedGet('auth/me/', (value): value is Profile => hasText('email')(value) &&
    typeof Reflect.get(value, 'can_manage_companies') === 'boolean' &&
    typeof Reflect.get(value, 'can_manage_billing') === 'boolean', new AbortController().signal)
  if (version !== generation) throw new ApiError(401)
  account = user.email
  return user
}

function isSession(value: unknown): value is Session {
  return hasText('access')(value) && hasText('refresh')(value) && (!('recovery_codes' in value) ||
    (Array.isArray(value.recovery_codes) && value.recovery_codes.every(code => typeof code === 'string')))
}

function isLogin(value: unknown): value is Challenge | Session {
  return isSession(value) || (hasText('challenge')(value) &&
    (!('setup_key' in value) || hasText('setup_key')(value)))
}

export async function signIn(body: Login): Promise<Profile | Challenge> {
  const version = ++generation
  access = undefined
  account = undefined
  const pair = await write('login', isLogin, body)
  if (version !== generation) throw new ApiError(401)
  if ('challenge' in pair) return pair
  access = pair.access
  return profile()
}

export async function verifyFactor(challenge: string, code: string) {
  const version = ++generation
  const pair = await write('mfa/verify', isSession, { challenge, code })
  if (version !== generation) throw new ApiError(401)
  access = pair.access
  return pair.recovery_codes ?? []
}

export async function forgotPassword(email: string) {
  await write('forgot-password', (value): value is { accepted: true } =>
    !!value && typeof value === 'object' && 'accepted' in value && value.accepted === true, { email })
}

export async function resetPassword(proof: ResetProof, password: string) {
  await write(proof.invitation ? 'accept-invitation' : 'reset-password', isEmptyData,
    { uid: proof.uid, token: proof.token, new_password: password })
  generation++
  account = undefined
  access = undefined
}

export async function signOut() {
  generation++
  account = undefined
  access = undefined
  await write('logout', isEmptyData)
}

export async function authenticatedPost<T>(
  path: string,
  body: Record<string, unknown>,
  validate: (value: unknown) => value is T,
  signal: AbortSignal,
  method: 'POST' | 'PATCH' = 'POST',
  timeoutMs?: number,
): Promise<T> {
  return authenticatedRequest(path, validate, signal, { method, body: JSON.stringify(body), timeoutMs })
}
