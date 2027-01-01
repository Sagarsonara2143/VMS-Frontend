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
const { RolePanel } = await server.ssrLoadModule('/src/features/roles/RolePanel.tsx')
const { FormDialog } = await server.ssrLoadModule('/src/shared/components/forms/FormDialog.tsx')
const { PageHeader } = await server.ssrLoadModule('/src/shared/components/PageHeader.tsx')
const { DataTable } = await server.ssrLoadModule('/src/shared/components/data-display/DataTable.tsx')

const roleId = randomUUID()
const forms = [
  { name: 'creating a role', title: 'Create custom role', open: 'Create role', status: 409, error: /already in use/,
    values: { name: 'Front desk', 'roles.view': 'on' } },
  { name: 'managing a member', title: 'Manage an existing member', open: 'Manage member', status: 404, error: /member unavailable/,
    values: { role: roleId, action: 'grant', email: 'member@example.org' } },
]

for (const form of forms) {
  test('canceling after a failed save clears the roles page error: ' + form.name, async t => {
    const company = randomUUID()
    t.mock.method(globalThis, 'fetch', async (url, options) => {
      if (url.endsWith('csrf/')) return success({ csrf: randomUUID() })
      if (url.endsWith('refresh/')) return success({ refresh: randomUUID(), access: randomUUID() })
      if (url.endsWith('me/')) return success({ email: 'actor@example.org' })
      if (url.endsWith('permissions/')) return success({ tenant_id: company, permissions: ['roles.view', 'roles.create', 'roles.assign'] })
      if (options?.method === 'POST') return new Response(null, { status: form.status })
      return success({ results: [{ id: roleId, name: 'Front desk', system_key: '', permissions: ['roles.view'] }], next: null, previous: null })
    })
    const NativeFormData = globalThis.FormData
    globalThis.FormData = class extends NativeFormData {
      constructor() {
        super()
        for (const [key, value] of Object.entries(form.values)) this.set(key, value)
      }
    }
    t.after(() => { globalThis.FormData = NativeFormData })

    const panel = mount(RolePanel, { company })
    const view = () => {
      const tree = panel.render()
      return {
        dialog: find(tree, node => node.type === FormDialog && node.props.title === form.title)?.props,
        notice: find(tree, node => node.type === 'p' && node.props.role === 'status')?.props.children,
        open: () => {
          const actions = find(tree, node => node.type === PageHeader).props.actions
          const primary = find(actions, node => node.props.primary?.label === form.open)?.props.primary
          const button = primary ?? find(actions, node => node.props.onClick && [node.props.children].flat().includes(form.open)).props
          button.onClick()
        },
        table: find(tree, node => node.type === DataTable)?.props,
      }
    }
    view()
    await settle()
    view().open()
    assert.equal(view().dialog.open, true)
    await view().dialog.onSubmit({ preventDefault() {}, currentTarget: undefined })
    assert.equal(view().dialog.open, true)
    assert.match(view().dialog.error, form.error)

    view().dialog.onOpenChange(false)
    assert.equal(view().dialog.open, false)
    assert.equal(view().notice, undefined)
    assert.equal(view().table.rows.length, 1)
    view().open()
    assert.equal(view().dialog.open, true)
    assert.equal(view().dialog.error, '')
  })
}


for (const grants of [['roles.view'], ['roles.view', 'roles.create']]) {
  test('role header aligns permitted creation action with title for ' + grants.join(', '), async t => {
    const company = randomUUID()
    t.mock.method(globalThis, 'fetch', async url => {
      if (url.endsWith('csrf/')) return success({ csrf: 'test' })
      if (url.endsWith('refresh/')) return success({ refresh: 'test', access: 'test' })
      if (url.endsWith('permissions/')) return success({ tenant_id: company, permissions: grants })
      return success({ results: [], next: null, previous: null })
    })
    const panel = mount(RolePanel, { company, description: 'Example Company · example' })
    panel.render()
    await settle()
    const tree = panel.render()
    const header = find(tree, node => node.type === PageHeader).props
    assert.equal(header.title, 'Roles and access')
    assert.equal(header.description, 'Example Company · example')
    const create = find(header.actions, node => node.props.primary?.label === 'Create role')
    assert.equal(!!create, grants.includes('roles.create'))
    assert.equal(find(tree, node => node.props.primary?.label === 'Create role'), undefined)
  })
}
