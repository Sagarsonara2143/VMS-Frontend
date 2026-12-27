import test from 'node:test'
import assert from 'node:assert/strict'
import { profile, signIn, signOut } from '../src/features/auth/session.ts'
import { randomUUID } from 'node:crypto'

test('parallel restore, expiry, login and revocation use the browser contract', async t => {
  let rotations = 0
  let valid = true
  let expired = false
  const csrf = randomUUID()
  let access = randomUUID()
  const user = { email: 'person@example.org' }
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    const action = url.split('/').at(-2)
    if (action === 'csrf') return Response.json({ csrf })
    if (action === 'me') {
      assert.equal(options.headers.Authorization, 'Bearer ' + access)
      if (expired) return new Response(null, { status: 401 })
      return Response.json(user)
    }
    assert.equal(options.headers['X-CSRFToken'], csrf)
    assert.equal(options.method, 'POST')
    if (action === 'logout') {
      valid = false
      return new Response(null, { status: 204 })
    }
    if (action === 'login') valid = true
    if (!valid) return new Response(null, { status: 401 })
    if (action === 'refresh') rotations++
    expired = false
    access = randomUUID()
    return Response.json({ access })
  })
  assert.deepEqual(await Promise.all([profile(), profile()]), [user, user])
  assert.equal(rotations, 1)
  expired = true
  assert.deepEqual(await profile(), user)
  assert.equal(rotations, 2)
  await signOut()
  await assert.rejects(profile(), { status: 401 })
  assert.deepEqual(await signIn({ ...user, password: randomUUID() }), user)
  await signOut()
})
