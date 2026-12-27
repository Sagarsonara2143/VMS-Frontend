import { ApiError, requestJson } from '../../shared/services/api/client.ts'

type Profile = { email: string }
type Login = { email: string; password: string }
let access: string | undefined
let generation = 0
let refreshing: Promise<void> | undefined

function hasText<K extends string>(key: K) {
  return (value: unknown): value is Record<K, string> =>
    !!value && typeof value === 'object' && key in value &&
    typeof Reflect.get(value, key) === 'string' && Reflect.get(value, key).length > 0
}

async function write<T>(
  action: 'login' | 'logout' | 'refresh',
  validate: (value: unknown) => value is T,
  body?: Login,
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
    refreshing = write('refresh', hasText('access')).then((pair) => {
      if (version === generation) access = pair.access
    }).finally(() => { refreshing = undefined })
  }
  return refreshing
}

export async function profile(): Promise<Profile> {
  const version = generation
  if (!access) await refresh()
  const read = async () => {
    if (!access || version !== generation) throw new ApiError(401)
    const user = await requestJson('auth/me/', hasText('email'), new AbortController().signal,
      { headers: { Authorization: 'Bearer ' + access } })
    if (version !== generation) throw new ApiError(401)
    return user
  }
  const previous = access
  try {
    return await read()
  } catch (error) {
    if (!(error instanceof ApiError) || error.status !== 401 || version !== generation) throw error
    if (previous === access) {
      access = undefined
      await refresh()
    }
    return read()
  }
}

export async function signIn(body: Login): Promise<Profile> {
  const version = ++generation
  access = undefined
  const pair = await write('login', hasText('access'), body)
  if (version !== generation) throw new ApiError(401)
  access = pair.access
  return profile()
}

export async function signOut() {
  generation++
  access = undefined
  await write('logout', (value): value is null => value === null)
}
