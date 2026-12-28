import { success } from './responses.mjs'
import { randomUUID } from 'node:crypto'
import assert from 'node:assert/strict'
import test from 'node:test'
import { list, save, setAccess } from '../src/features/masters/api.ts'

test('company and branch lookups, scoped updates and denied access', async t => {
  const tenant = randomUUID()
  const branch = randomUUID()
  const row = { id: randomUUID(), name: 'Test', code: 'TEST', is_active: true }
  const signal = new AbortController().signal
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    if (url.endsWith('csrf/')) return success({ csrf: randomUUID() })
    if (url.endsWith('refresh/')) return success({ refresh: randomUUID(), access: randomUUID() })
    if (url.endsWith('me/')) return success({ email: 'actor@example.org' })
    assert.ok(url.startsWith('/api/v1/tenants/' + tenant + '/'))
    if (url.includes('departments/')) {
      assert.ok(url.includes('branch_id=' + branch))
      assert.ok(url.includes('active=true'))
      return success({ results: [row], next: null, previous: null })
    }
    if (url.endsWith('access/')) return new Response(null, { status: 403 })
    assert.equal(options.method, 'PATCH')
    return success(row)
  })
  assert.deepEqual((await list(tenant, 'departments', 1, '', signal, true, branch)).results, [row])
  assert.deepEqual(await save(tenant, 'employees', row.id, { name: 'Test' }, signal), row)
  await assert.rejects(setAccess(tenant, branch, 'person@example.org', true, signal), { status: 403 })
})
