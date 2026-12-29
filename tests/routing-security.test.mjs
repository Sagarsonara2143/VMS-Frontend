import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { clearPaymentToken, getPaymentToken, readSubscribeHash } from '../src/app/routes/paymentLink.ts'

test('paymentLink captures subscribe token into memory and strips URL hash', () => {
  const originalLocation = globalThis.location
  const originalHistory = globalThis.history
  let replacedUrl = null

  globalThis.location = {
    hash: '#subscribe?token=secret-test-token-123',
    pathname: '/',
    search: '',
  }
  globalThis.history = {
    replaceState(_state, _title, url) {
      replacedUrl = url
    },
  }

  try {
    clearPaymentToken()
    assert.equal(getPaymentToken(), null)
    assert.equal(readSubscribeHash(), 'secret-test-token-123')
    assert.equal(getPaymentToken(), 'secret-test-token-123')
    assert.equal(replacedUrl, '/')

    clearPaymentToken()
    assert.equal(getPaymentToken(), null)
  } finally {
    globalThis.location = originalLocation
    globalThis.history = originalHistory
  }
})

test('paymentLink ignores non-subscribe hashes and missing tokens', () => {
  const originalLocation = globalThis.location
  const originalHistory = globalThis.history
  let called = false

  globalThis.history = {
    replaceState() {
      called = true
    },
  }

  try {
    clearPaymentToken()
    globalThis.location = { hash: '#register', pathname: '/', search: '' }
    assert.equal(readSubscribeHash(), null)
    assert.equal(called, false)

    globalThis.location = { hash: '#subscribe?other=1', pathname: '/', search: '' }
    assert.equal(readSubscribeHash(), null)
    assert.equal(called, false)
  } finally {
    globalThis.location = originalLocation
    globalThis.history = originalHistory
  }
})

test('RolePanel renders MasterPanel exactly once to prevent duplicate settings UI', () => {
  const source = readFileSync(new URL('../src/features/roles/RolePanel.tsx', import.meta.url), 'utf8')
  const matches = source.match(/<MasterPanel\b/g) ?? []
  assert.equal(matches.length, 1)
})

test('LegacyLinkBridge handles all required legacy hash routes', () => {
  const source = readFileSync(new URL('../src/app/routes/LegacyLinkBridge.tsx', import.meta.url), 'utf8')
  for (const marker of ['#billing/return', '#billing/cancel', '#register', 'readSubscribeHash', 'getResetProof']) {
    assert.ok(source.includes(marker), `Missing legacy hash handler: ${marker}`)
  }
})
