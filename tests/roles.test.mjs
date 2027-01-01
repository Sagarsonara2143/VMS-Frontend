import { success } from './responses.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { can, canAssign, loadPermissions, assign } from '../src/features/roles/access.ts'

test('deny by default, protect system roles and check delegation', () => {
  const role = { system_key: '', permissions: ['roles.view'] }
  assert.equal(can([], 'roles.view'), false)
  assert.equal(canAssign(['roles.assign'], role), false)
  const rights = ['roles.view', 'roles.assign']
  assert.equal(canAssign(rights, role), true)
  assert.equal(canAssign(rights, { ...role, system_key: 'client_admin' }), false)
})

test('reject mismatched tenant and do not retry a denied role write', async t => {
  const tenant = randomUUID()
  const signal = new AbortController().signal
  const access = randomUUID()
  let writes = 0
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    if (url.endsWith('csrf/')) return success({ csrf: randomUUID() })
    if (url.endsWith('refresh/')) return success({ access, refresh: randomUUID() })
    assert.equal(options.headers.Authorization, 'Bearer ' + access)
    if (url.endsWith('me/')) return success({ email: 'actor@example.org' })
    if (url.endsWith('permissions/')) return success({ tenant_id: randomUUID(), permissions: [] })
    assert.equal(options.method, 'POST')
    writes++
    return new Response(null, { status: 403 })
  })
  await assert.rejects(loadPermissions(tenant, signal), { status: 502 })
  await assert.rejects(assign(tenant, randomUUID(), 'grant', 'member@example.org', signal), { status: 403 })
  assert.equal(writes, 1)
})

test('gate permission is accepted without granting delegation to an unprivileged user', async t => {
  const tenant = randomUUID()
  t.mock.method(globalThis, 'fetch', async url => {
    if (url.endsWith('csrf/')) return success({ csrf: randomUUID() })
    if (url.endsWith('refresh/')) return success({ access: randomUUID(), refresh: randomUUID() })
    if (url.endsWith('me/')) return success({ email: 'guard@example.org' })
    assert.ok(url.endsWith('permissions/'))
    return success({ tenant_id: tenant, permissions: ['security.gate'] })
  })
  assert.deepEqual(await loadPermissions(tenant, new AbortController().signal), ['security.gate'])
  const role = { system_key: '', permissions: ['security.gate'] }
  assert.equal(canAssign(['roles.assign'], role), false)
  assert.equal(canAssign(['roles.assign', 'security.gate'], role), true)
})
