import test from 'node:test'
import assert from 'node:assert/strict'
import { soleCompany } from '../src/features/tenants/directory.ts'
import { validDashboard } from '../src/features/tenants/dashboard.ts'

const company = { id: 'one', name: 'Company', code: 'demo' }
const page = { count: 1, results: [company], next: null, previous: null }

test('automatic entry requires exactly one membership across all pages', () => {
  assert.equal(soleCompany(page), company)
  for (const change of [{ count: 0 }, { count: 2 }, { results: [] }, { next: 'more' }, { previous: 'prev' }]) {
    assert.equal(soleCompany({ ...page, ...change }), null)
  }
})

const dashboard = {
  tenant_id: 'one', is_company_admin: false, subscription: null,
  counts: { branches: 0, departments: 0, designations: 0, gates: 0, employees: 0 },
}
test('dashboard rejects another company or malformed counts', () => {
  assert.ok(validDashboard(dashboard, 'one'))
  assert.equal(validDashboard(dashboard, 'two'), false)
  assert.equal(validDashboard({ ...dashboard, counts: { ...dashboard.counts, employees: -1 } }, 'one'), false)
})
test('purchased terms require administrator scope and complete data', () => {
  const subscription = {
    status: 'active', paid_through: null, valid_until: '2027-01-01T00:00:00Z',
    terms: { name: 'Standard', currency: 'USD', price: '30.00', cycle: 'monthly',
      branch_limit: 3, employee_limit: 20, gate_limit: 5, storage_gb: 10, monthly_visit_limit: 500 },
  }
  const admin = { ...dashboard, is_company_admin: true, subscription }
  assert.ok(validDashboard(admin, 'one'))
  assert.equal(validDashboard({ ...dashboard, subscription }, 'one'), false)
  assert.equal(validDashboard({ ...admin, subscription: { ...subscription, terms: {} } }, 'one'), false)
})
