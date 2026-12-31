import test from 'node:test'
import assert from 'node:assert/strict'
import { postLoginDestination } from '../src/features/auth/navigation.ts'

const admin = { isProvider: true, canManageBilling: true }
const client = { isProvider: false, canManageBilling: false }

test('login discards destinations from the other portal', () => {
  assert.equal(postLoginDestination(admin, '/workspace?section=employees'), '/platform/companies')
  assert.equal(postLoginDestination(admin, '/workspace/subscription'), '/platform/companies')
  assert.equal(postLoginDestination(client, '/platform/companies'), '/workspace')
  assert.equal(postLoginDestination(admin, undefined), '/platform/companies')
})

test('login preserves permitted deep links and respects billing permission', () => {
  assert.equal(postLoginDestination(admin, '/platform/companies/123?tab=details'), '/platform/companies/123?tab=details')
  assert.equal(postLoginDestination(client, '/workspace?section=employees'), '/workspace?section=employees')
  assert.equal(postLoginDestination({ ...admin, canManageBilling: false }, '/platform/plans'), '/platform/companies')
})

test('external and normalized cross-portal paths cannot override the landing page', () => {
  for (const path of ['//example.org', 'https://example.org', '/\\example.org', '/platform/../workspace', '/platform-other', '/login']) {
    assert.equal(postLoginDestination(admin, path), '/platform/companies')
  }
})
