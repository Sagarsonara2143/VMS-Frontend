import { listPlans, type Plan } from './client.ts'

export const modules = { visitors: 'Visitors', appointments: 'Appointments', reports: 'Reports' }
export const limits = {
  branch_limit: 'Branches',
  monthly_visit_limit: 'Monthly visits',
  employee_limit: 'Employees',
  gate_limit: 'Gates / Entrances',
  storage_gb: 'Storage',
  grace_days: 'Renewal grace',
}
export const limitKeys = Object.keys(limits) as (keyof typeof limits)[]
export const currencies = ['INR', 'USD', 'EUR', 'GBP', 'CAD', 'AUD']
export const pageSize = 6

export function statusOf(plan: Plan) {
  return !plan.is_available ? 'Unavailable' : plan.is_visible ? 'Published' : 'Private'
}

export function formatPrice(plan: Plan) {
  if (!/^[A-Z]{3}$/.test(plan.currency)) return plan.currency + ' ' + plan.price
  return new Intl.NumberFormat(undefined, {
    style: 'currency', currency: plan.currency, minimumFractionDigits: 0, maximumFractionDigits: 2,
  }).format(Number(plan.price))
}

export function planFields(data: FormData, source?: Plan) {
  if (!data.has('modules')) throw new Error('Select at least one included module.')
  const code = String(data.get('code') ?? '')
  if (!/^[a-z0-9][a-z0-9_-]{0,39}$/.test(code)) throw new Error('Enter a valid lowercase plan code.')
  if (source?.code === code) throw new Error('Choose a new code for the revised terms.')
  return {
    ...Object.fromEntries(data),
    modules: data.getAll('modules'),
    is_visible: data.has('is_visible'),
    featured: data.has('featured'),
  }
}

// The staff endpoint only supports page numbers. Never expose a partial export.
export async function readCatalog(signal: AbortSignal, page?: number) {
  if (page !== undefined) return listPlans(page, signal)
  const rows = new Map<string, Plan>()
  for (let index = 1; ; index++) {
    signal.throwIfAborted()
    const { results, has_next } = await listPlans(index, signal)
    const previous = rows.size
    for (const plan of results) rows.set(plan.id, plan)
    if (!has_next) return { results: Array.from(rows.values()), has_next: false }
    if (rows.size === previous) throw new Error('Catalog pagination stalled.')
  }
}

export function filterPlans(plans: Plan[], cycle: Plan['cycle']) {
  return plans.filter((plan) => plan.cycle === cycle)
}

function csvCell(value: string | number | boolean) {
  const text = String(value)
  const safe = /^\s*[=+@-]/.test(text) ? "'" + text : text
  return '"' + safe.replaceAll('"', '""') + '"'
}

export function plansCsv(plans: Plan[]) {
  const header = ['Name', 'Code', 'Cycle', 'Currency', 'Price', 'Status', 'Featured', 'Branches',
    'Monthly visits', 'Employees', 'Gates', 'Storage (GB)', 'Grace (days)', 'Modules']
  const rows = plans.map((plan) => [
    plan.name, plan.code, plan.cycle, plan.currency, plan.price, statusOf(plan), plan.featured,
    ...limitKeys.map((key) => plan[key]), plan.modules.join(', '),
  ])
  return [header, ...rows].map((row) => row.map(csvCell).join(',')).join('\r\n')
}

export function downloadPlans(plans: Plan[], cycle: Plan['cycle']) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob(['\uFEFF', plansCsv(plans)], { type: 'text/csv;charset=utf-8' }))
  link.download = 'vms-plans-' + cycle + '.csv'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}
