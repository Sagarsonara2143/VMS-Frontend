import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import test, { after } from 'node:test'
import { createServer } from 'vite'
import { find, mount, settle } from './mount.mjs'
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
