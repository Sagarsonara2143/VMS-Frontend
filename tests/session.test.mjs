import { success } from './responses.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import { profile, signIn, signOut } from '../src/features/auth/session.ts'
import { randomUUID } from 'node:crypto'

test('profile requires explicit role flags and preserves platform permissions', async t => {
  let user = { email: 'person@example.org' }
  t.mock.method(globalThis, 'fetch', async url => {
    if (url.endsWith('/csrf/')) return success({ csrf: randomUUID() })
    if (url.endsWith('/me/')) return success(user)
    if (url.endsWith('/logout/')) return success({})
    return success({ access: randomUUID(), refresh: randomUUID() })
  })
  await assert.rejects(profile(), { status: 502 })
  user = { ...user, can_manage_companies: true, can_manage_billing: true }
  assert.deepEqual(await profile(), user)
  await signOut()
})

test('parallel restore, expiry, login and revocation use the browser contract', async t => {
  let rotations = 0
  let valid = true
  let expired = false
  const csrf = randomUUID()
  let access = randomUUID()
  const user = { email: 'person@example.org', can_manage_companies: false, can_manage_billing: false }
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    const action = url.split('/').at(-2)
    if (action === 'csrf') return success({ csrf })
    if (action === 'me') {
      assert.equal(options.headers.Authorization, 'Bearer ' + access)
      if (expired) return new Response(null, { status: 401 })
      return success(user)
    }
    assert.equal(options.headers['X-CSRFToken'], csrf)
    assert.equal(options.method, 'POST')
    if (action === 'logout') {
      valid = false
      return success({})
    }
    if (action === 'login') valid = true
    if (!valid) return new Response(null, { status: 401 })
    if (action === 'refresh') rotations++
    expired = false
    access = randomUUID()
    return success({ access, refresh: randomUUID() })
  })
  assert.deepEqual(await Promise.all([profile(), profile()]), [user, user])
  assert.equal(rotations, 1)
  expired = true
  assert.deepEqual(await profile(), user)
  assert.equal(rotations, 2)
  await signOut()
  await assert.rejects(profile(), { status: 401 })
  assert.deepEqual(await signIn({ email: user.email, password: randomUUID() }), user)
  await signOut()
})

test('challenge precedes session issuance and recovery uses CSRF', async t => {
  const { verifyFactor, forgotPassword, resetPassword } = await import('../src/features/auth/session.ts')
  const csrf = randomUUID()
  const challenge = randomUUID()
  const seen = []
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    if (url.endsWith('/csrf/')) return success({ csrf })
    assert.equal(options.headers['X-CSRFToken'], csrf)
    seen.push(url)
    if (url.endsWith('/login/')) return success({ challenge }, { status: 202 })
    if (url.endsWith('/verify/')) {
      assert.equal(JSON.parse(options.body).challenge, challenge)
      return success({ refresh: randomUUID(), access: randomUUID(), recovery_codes: ['synthetic'] })
    }
    if (url.endsWith('/forgot-password/')) return success({ accepted: true }, { status: 202 })
    return success({})
  })
  const result = await signIn({ email: 'person@example.org', password: randomUUID() })
  assert.deepEqual(result, { challenge })
  assert.deepEqual(seen, ['/api/v1/auth/login/'])
  assert.deepEqual(await verifyFactor(challenge, '123456'), ['synthetic'])
  await forgotPassword('person@example.org')
  await resetPassword({ uid: randomUUID(), token: randomUUID() }, randomUUID())
  assert.deepEqual(seen.slice(1), ['mfa/verify/', 'forgot-password/', 'reset-password/'].map(p => '/api/v1/auth/' + p))
})
