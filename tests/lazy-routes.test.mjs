import assert from 'node:assert/strict'
import test, { after } from 'node:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { createServer } from 'vite'

// Reset links are read from the address bar when their module loads.
globalThis.location = { hash: '', pathname: '/', search: '' }
const server = await createServer({
  configFile: false,
  resolve: { alias: { '@': process.cwd() + '/src' } },
  server: { middlewareMode: true, hmr: false, watch: null, ws: false },
  optimizeDeps: { noDiscovery: true },
})
after(() => server.close())
const load = (path) => server.ssrLoadModule('/src/' + path)
const { platformRoutes } = await load('app/routes/platform.routes.tsx')
const { tenantRoutes } = await load('app/routes/tenant.routes.tsx')
const { authRoutes, onboardingRoutes, planSelectionRoutes } = await load('app/routes/auth.routes.tsx')
const { AuthContext } = await load('features/auth/context/AuthContext.ts')

const flatten = (route) => [route, ...(route.children ?? []).flatMap(flatten)]

async function open(routes, path, auth) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  if (!router.state.initialized) {
    await new Promise((resolve) => {
      const stop = router.subscribe((state) => { if (state.initialized) { stop(); resolve() } })
    })
  }
  assert.equal(router.state.errors, null)
  const html = renderToStaticMarkup(createElement(AuthContext.Provider, { value: auth },
    createElement(RouterProvider, { router })))
  router.dispose()
  return html
}

test('every lazy route resolves to a component', async () => {
  const lazy = [platformRoutes, tenantRoutes, onboardingRoutes, planSelectionRoutes]
    .flatMap(flatten).filter((route) => route.lazy)
  assert.equal(lazy.length, 10)
  for (const route of lazy) assert.equal(typeof (await route.lazy()).Component, 'function', route.path)
})

test('sign-in, MFA and recovery screens never depend on a later download', () => {
  assert.deepEqual(flatten(authRoutes).filter((route) => route.lazy), [])
})

test('guards still hide lazy pages from signed-out, non-provider and non-billing users', async () => {
  const signedOut = { status: 'unauthenticated', isAuthenticated: false }
  const member = { status: 'authenticated', isAuthenticated: true, isProvider: false, identity: { email: 'member@example.test' } }
  const provider = { ...member, isProvider: true, canManageBilling: false }
  assert.equal(await open([tenantRoutes], '/workspace', signedOut), '')
  assert.equal(await open([platformRoutes], '/platform/companies', signedOut), '')
  assert.equal(await open([platformRoutes], '/platform/companies', member), '')
  assert.equal(await open([tenantRoutes], '/workspace', provider), '')
  assert.match(await open([tenantRoutes], '/workspace/subscription', member), /Subscription and billing/)
  const plans = 'Active Professional subscriptions'
  assert.ok(!(await open([platformRoutes], '/platform/plans', provider)).includes(plans))
  assert.ok((await open([platformRoutes], '/platform/plans', { ...provider, canManageBilling: true })).includes(plans))
})
