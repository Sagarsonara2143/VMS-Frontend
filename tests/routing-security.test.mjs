import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { clearPaymentToken, getPaymentToken, readSubscribeHash } from '../src/app/routes/paymentLink.ts'
import {
  formatSubmittedDate,
  getBillingValidationLabel,
  getCompanyInitial,
  getStatusLabel,
} from '../src/features/tenants/utils/applicationPresentation.ts'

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

test('CompanyWorkspace renders MasterPanel exactly once to prevent duplicate settings UI', () => {
  const source = readFileSync(new URL('../src/features/roles/RolePanel.tsx', import.meta.url), 'utf8')
  assert.doesNotMatch(source, /<MasterPanel\b/)
  const workspace = readFileSync(new URL('../src/features/tenants/CompanyWorkspace.tsx', import.meta.url), 'utf8')
  const matches = workspace.match(/<MasterPanel\b/g) ?? []
  assert.equal(matches.length, 1)
})

test('LegacyLinkBridge handles all required legacy hash routes', () => {
  const source = readFileSync(new URL('../src/app/routes/LegacyLinkBridge.tsx', import.meta.url), 'utf8')
  for (const marker of ['#billing/return', '#billing/cancel', '#register', 'readSubscribeHash', 'getResetProof']) {
    assert.ok(source.includes(marker), `Missing legacy hash handler: ${marker}`)
  }
})

test('applicationPresentation formats company initials, dates, and status labels safely', () => {
  assert.equal(getCompanyInitial(' northstar '), 'N')
  assert.equal(getCompanyInitial(''), '?')
  assert.equal(formatSubmittedDate(undefined), '—')
  assert.equal(formatSubmittedDate('not-a-date'), '—')
  assert.notEqual(formatSubmittedDate('2026-12-01T10:00:00Z'), '—')
  assert.equal(getStatusLabel('pending'), 'Pending payment')
  assert.equal(getStatusLabel('active'), 'active')
  assert.equal(getBillingValidationLabel(true), 'Validated')
  assert.equal(getBillingValidationLabel(false), 'Awaiting validation')
})

test('CompaniesPage gates Invite Company on isProvider rather than canManageBilling', () => {
  const source = readFileSync(
    new URL('../src/features/platform/pages/CompaniesPage.tsx', import.meta.url),
    'utf8',
  )
  assert.ok(source.includes('{isProvider && ('))
  assert.ok(source.includes('billing={canManageBilling}'))
})
