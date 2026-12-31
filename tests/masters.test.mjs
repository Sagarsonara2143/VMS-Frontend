import { success } from './responses.mjs'
import { randomUUID } from 'node:crypto'
import assert from 'node:assert/strict'
import test from 'node:test'
import { list, listOptions, save, setAccess } from '../src/features/masters/api.ts'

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

test('form dropdown options include every page and keep the branch scope', async t => {
  const first = { id: 'one', name: 'First', code: 'FIRST', is_active: true }
  const second = { id: 'two', name: 'Second', code: 'SECOND', is_active: true }
  t.mock.method(globalThis, 'fetch', async url => {
    if (url.endsWith('csrf/')) return success({ csrf: 'test' })
    if (url.endsWith('refresh/')) return success({ refresh: 'test', access: 'test' })
    const params = new URL(url, 'http://localhost').searchParams
    assert.equal(params.get('active'), 'true')
    assert.equal(params.get('branch_id'), 'branch-one')
    assert.equal(params.get('search'), '')
    return success(params.get('page') === '1'
      ? { results: [first], next: '/next', previous: null }
      : { results: [second], next: null, previous: '/previous' })
  })
  assert.deepEqual(await listOptions('tenant-one', 'departments', new AbortController().signal, 'branch-one'), [first, second])
  await assert.rejects(listOptions('tenant-one', 'departments', AbortSignal.abort()), { name: 'AbortError' })
})
