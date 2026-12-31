import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import test, { after } from 'node:test'
import * as React from 'react'
import { createServer } from 'vite'
import { success } from './responses.mjs'

const server = await createServer({
  configFile: false,
  resolve: { alias: { '@': process.cwd() + '/src' } },
  server: { middlewareMode: true, hmr: false, watch: null, ws: false },
  optimizeDeps: { noDiscovery: true },
})
after(() => server.close())
const { MasterPanel } = await server.ssrLoadModule('/src/features/masters/MasterPanel.tsx')
const { FormDialog } = await server.ssrLoadModule('/src/shared/components/forms/FormDialog.tsx')
const { PageHeader } = await server.ssrLoadModule('/src/shared/components/PageHeader.tsx')
const { DataTable } = await server.ssrLoadModule('/src/shared/components/data-display/DataTable.tsx')

/** Keeps hook state between renders, so events can be tested without a browser. Child components are not rendered. */
function mount(component, props) {
  const internals = React.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE
  const slots = []
  let index = 0
  let effects = []
  const slot = create => {
    const at = index++
    if (!(at in slots)) slots[at] = create()
    return at
  }
  const dispatcher = {
    useState(initial) {
      const at = slot(() => typeof initial === 'function' ? initial() : initial)
      return [slots[at], next => { slots[at] = typeof next === 'function' ? next(slots[at]) : next }]
    },
    useRef: initial => slots[slot(() => ({ current: initial }))],
    useEffect(run, deps) {
      const at = slot(() => ({}))
      const previous = slots[at]
      if (previous.deps?.every((value, i) => Object.is(value, deps[i]))) return
      slots[at] = { deps }
      effects.push(() => { previous.cleanup?.(); slots[at].cleanup = run() })
    },
  }
  return {
    render() {
      const outer = internals.H
      internals.H = dispatcher
      index = 0
      effects = []
      let tree
      try { tree = component(props) } finally { internals.H = outer }
      effects.forEach(run => run())
      return tree
    },
  }
}

function find(node, match) {
  if (Array.isArray(node)) {
    for (const child of node) {
      const found = find(child, match)
      if (found) return found
    }
    return undefined
  }
  if (!node?.props) return undefined
  return match(node) ? node : find(node.props.children, match)
}
const settle = () => new Promise(resolve => setTimeout(resolve, 20))

async function failedSave(t) {
  const row = { id: randomUUID(), name: 'Main Gate', code: 'G1', is_active: true }
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    if (url.endsWith('csrf/')) return success({ csrf: randomUUID() })
    if (url.endsWith('refresh/')) return success({ refresh: randomUUID(), access: randomUUID() })
    if (url.endsWith('me/')) return success({ email: 'actor@example.org' })
    if (options?.method === 'POST') return new Response(null, { status: 409 })
    return success({ results: [row], next: null, previous: null })
  })
  const panel = mount(MasterPanel, { company: randomUUID(), resource: 'gates', grants: ['organization.manage'] })
  const view = () => {
    const tree = panel.render()
    return {
      dialog: find(tree, node => node.type === FormDialog).props,
      notice: find(tree, node => node.type === 'p' && node.props.role === 'status')?.props.children,
      add: find(tree, node => node.type === PageHeader).props.actions.props.primary,
      table: find(tree, node => node.type === DataTable)?.props,
    }
  }
  view()
  await settle()
  view().add.onClick()
  await view().dialog.onSubmit({ preventDefault() {}, currentTarget: undefined })
  assert.equal(view().dialog.open, true)
  assert.match(view().dialog.error, /duplicate codes/)
  return { view, row }
}

test('canceling a failed save clears its error from the page and the next new form', async t => {
  const { view } = await failedSave(t)
  view().dialog.onOpenChange(false)
  assert.equal(view().dialog.open, false)
  assert.equal(view().notice, undefined)
  assert.equal(view().table.rows.length, 1)
  view().add.onClick()
  assert.equal(view().dialog.open, true)
  assert.equal(view().dialog.error, undefined)
})

test('opening a record to edit starts without an earlier error', async t => {
  const { view, row } = await failedSave(t)
  const edit = view().table.columns.find(column => column.label === 'Actions').render(row)
  edit.props.onClick()
  assert.equal(view().dialog.title, 'Edit record')
  assert.equal(view().dialog.error, undefined)
})
