import { ApiError, requestJson } from '../../shared/services/api/client.ts'

type Profile = { email: string }
type Login = { email: string; password: string; enroll?: boolean }
export type Challenge = { challenge: string; setup_key?: string }
export type ResetProof = { uid: string; token: string }
type Session = { access: string; recovery_codes?: string[] }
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
  action: 'login' | 'logout' | 'refresh' | 'mfa/verify' | 'forgot-password' | 'reset-password',
  validate: (value: unknown) => value is T,
  body?: Record<string, string | boolean>,
): Promise<T> {
  const run = async () => {
    const signal = new AbortController().signal
    const { csrf } = await requestJson('auth/csrf/', hasText('csrf'), signal)
    return requestJson('auth/' + action + '/', validate, signal, {
      method: 'POST',
      headers: { 'X-CSRFToken': csrf, 'Content-Type': 'application/json' },
      body: JSON.stringify(body ?? {}),
    })
  }
  return globalThis.navigator?.locks
    ? navigator.locks.request('vms-session', run)
    : run()
}

function refresh() {
  if (!refreshing) {
    const version = generation
    refreshing = write('refresh', hasText('access')).then(async (pair) => {
      // Another tab may have replaced the same-origin refresh cookie.
      if (account && version === generation) {
        const owner = await requestJson('auth/me/', hasText('email'), new AbortController().signal,
          { headers: { Authorization: 'Bearer ' + pair.access } })
        if (owner.email !== account) throw new ApiError(401)
      }
      if (version === generation) access = pair.access
    }).finally(() => { refreshing = undefined })
  }
  return refreshing
}

export async function authenticatedGet<T>(
  path: string,
  validate: (value: unknown) => value is T,
  signal: AbortSignal,
): Promise<T> {
  signal.throwIfAborted()
  const version = generation
  if (!access) await refresh()
  const read = async () => {
    if (!access || version !== generation) throw new ApiError(401)
    signal.throwIfAborted()
    const user = await requestJson(path, validate, signal,
      { headers: { Authorization: 'Bearer ' + access } })
    if (version !== generation) throw new ApiError(401)
    return user
  }
  const previous = access
  try {
    return await read()
  } catch (error) {
    signal.throwIfAborted()
    if (!(error instanceof ApiError) || error.status !== 401 || version !== generation) throw error
    if (previous === access) {
      access = undefined
      await refresh()
    } else if (refreshing) {
      await refreshing
    }
    return read()
  }
}

export async function profile(): Promise<Profile> {
  const version = generation
  const user = await authenticatedGet('auth/me/', hasText('email'), new AbortController().signal)
  if (version !== generation) throw new ApiError(401)
  account = user.email
  return user
}

function isSession(value: unknown): value is Session {
  return hasText('access')(value) && (!('recovery_codes' in value) ||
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
  await write('reset-password', (value): value is null => value === null,
    { ...proof, new_password: password })
  generation++
  account = undefined
  access = undefined
}

export async function signOut() {
  generation++
  account = undefined
  access = undefined
  await write('logout', (value): value is null => value === null)
}

export async function authenticatedPost<T>(
  path: string,
  body: Record<string, unknown>,
  validate: (value: unknown) => value is T,
  signal: AbortSignal,
): Promise<T> {
  // Bearer-only endpoints. Never replay a write after a timeout or a denial.
  const version = generation
  await profile()
  signal.throwIfAborted()
  if (!access || generation !== version) throw new ApiError(401)
  const result = await requestJson(path, validate, signal, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + access, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (generation !== version) throw new ApiError(401)
  return result
}
