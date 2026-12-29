import { useEffect, useState } from 'react'
import { Icon } from '@/shared/components/Icon'
import { CustomerPortal } from '../billing/CustomerPortal'
import { MasterPanel } from '../masters/MasterPanel'
import { labels, type Resource } from '../masters/api'
import { RolePanel } from '../roles/RolePanel'
import { loadPermissions, type Permission } from '../roles/access'
import { CompanyApplications } from './CompanyApplications'
import { CompanyPicker } from './CompanyPicker'
import { useTenant } from './context'
import { loadDashboard, sections, type Dashboard } from './dashboard'
import type { Company } from './directory'
import './workspace.css'

type Account = { email: string; logout: () => void }
const titles = { overview: 'Overview', ...labels, roles: 'Roles and access', applications: 'Company applications' }
type Screen = keyof typeof titles
const icons = {
  overview: 'grid', branches: 'building', employees: 'people', gates: 'gate',
  departments: 'network', designations: 'badge', roles: 'lock', applications: 'archive',
} as const

export function CompanyWorkspace(props: Account) {
  const { selected } = useTenant()
  const [applications, setApplications] = useState(false)
  if (selected) return <Workspace {...props} key={selected.id} company={selected} />
  return <section>
    <h1>{applications ? 'Applications' : 'Company access'}</h1>
    {applications ? <CompanyApplications /> : <CompanyPicker />}
    <button className="text-action" onClick={() => setApplications(!applications)}>
      {applications ? 'Back to companies' : 'Company applications'}
    </button>
    <p><button className="primary" onClick={props.logout}>Sign out</button></p>
  </section>
}

function Workspace({ email, logout, company }: Account & { company: Company }) {
  const { choose } = useTenant()
  const [screen, setScreen] = useState<Screen>('overview')
  const [grants, setGrants] = useState<Permission[]>([])
  const [data, setData] = useState<Dashboard | null>(null)
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    document.title = titles[screen] + ' · VMS'
    return () => { document.title = 'VMS · Sign in' }
  }, [screen])
  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    async function read() {
      const rights = await loadPermissions(company.id, signal)
      if (signal.aborted) return
      const result = rights.includes('organization.manage') || rights.includes('organization.branch')
        ? await loadDashboard(company.id, signal) : null
      if (signal.aborted) return
      setGrants(rights)
      setData(result)
      setStatus('ready')
    }
    read().catch(() => { if (!signal.aborted) setStatus('error') })
    return () => controller.abort()
  }, [company.id, attempt])

  function refresh() {
    setScreen('overview')
    setData(null)
    setGrants([])
    setStatus('loading')
    setAttempt(n => n + 1)
  }
  function nav(key: Screen) {
    return <button key={key} aria-current={screen === key ? 'page' : undefined}
      onClick={() => key === 'overview' ? refresh() : setScreen(key)}>
      <Icon name={icons[key]} />{titles[key]}
    </button>
  }
  const screens: Screen[] = ['overview']
  if (data) screens.push(...sections)
  if (grants.includes('roles.view')) screens.push('roles')
  screens.push('applications')
  const role = data?.is_company_admin ? 'Company administrator' : 'Company member'
  return <section className="platform tenant-home">
    <aside className="platform-bar">
      <div className="wordmark"><img src="/vms.svg" width="36" height="36" alt="" />VMS</div>
      <nav aria-label="Company navigation">
        <small>Workspace</small>
        {screens.map(nav)}
        <select aria-label="Workspace section" value={screen} onChange={event => {
          const target = screens.find(item => item === event.target.value)
          if (target === 'overview') refresh()
          else if (target) setScreen(target)
        }}>
          {screens.map(key => <option key={key} value={key}>{titles[key]}</option>)}
        </select>
      </nav>
      <footer>
        <div className="account"><b>{email[0].toUpperCase()}</b><div>{role}<small>{email}</small></div></div>
        <button onClick={() => choose('')}><Icon name="refresh" />Reload companies</button>
        <button onClick={logout}><Icon name="exit" />Sign out</button>
      </footer>
    </aside>
    <div className="workspace">
      <header>Company workspace <span>/</span> <strong>{titles[screen]}</strong></header>
      <div className="tenant-title">
        <div><small>{screen !== 'overview' && company.name + ' · '}{company.code}</small><h1>{screen === 'overview' ? company.name : titles[screen]}</h1></div>
        {screen === 'overview' && <button className="text-action" onClick={refresh} disabled={status === 'loading'}>
          <Icon name="refresh" /> Refresh</button>}
      </div>
      <p className="mobile-profile">{role} · {email} <button className="text-action" onClick={() => choose("")}>Reload companies</button></p>
      {screen === 'applications' ? <CompanyApplications /> : status === 'loading'
        ? <p role="status">Loading your workspace…</p> : status === 'error'
          ? <p role="alert">Unable to load this workspace. Refresh to check access again.</p>
          : screen === 'overview' ? data
            ? <Overview data={data} manage={grants.includes('organization.manage')} open={setScreen} />
            : <p>{grants.includes('roles.view') ? 'Open Roles and access to review company roles.'
              : 'Contact your administrator for workspace access.'}</p>
            : <div className="tenant-panel">{screen === 'roles'
              ? <RolePanel company={company.id} />
              : <MasterPanel key={screen} resource={screen} company={company.id} grants={grants} />}</div>}
    </div>
  </section>
}

function Overview({ data, manage, open }: {
  data: Dashboard; manage: boolean; open: (resource: Resource) => void
}) {
  const { counts, subscription } = data
  const plan = subscription?.terms
  const limits = { branches: plan?.branch_limit, employees: plan?.employee_limit, gates: plan?.gate_limit }
  const next = sections.find(key => !counts[key])
  const setup = manage && next
  const until = subscription?.status === 'grace' ? subscription.valid_until : subscription?.paid_through
  return <>
    <div className="tenant-banner">
      <small>{manage ? 'Company overview' : 'Assigned locations'}</small>
      <h2>{setup ? 'Set up your workspace' : 'Your organization'}</h2>
      <p>{setup ? 'Set up ' + labels[setup].toLowerCase() + ' to complete your directory.'
        : 'Review active records and manage access at your locations.'}</p>
      <button onClick={() => open(setup || 'branches')}>{setup ? labels[setup] : 'View branches'} <Icon name="arrow" /></button>
    </div>
    <div className="tenant-stats">
      {(['branches', 'employees', 'gates'] as const).map(key =>
        <button key={key} onClick={() => open(key)}>
          <span><Icon name={icons[key]} />{key}<Icon name="arrow" /></span>
          <strong>{counts[key]}</strong> {limits[key] ? 'of ' + limits[key] : 'active'}
          {limits[key] && <progress aria-label={labels[key]} value={counts[key]} max={limits[key]} />}
        </button>)}
    </div>
    <div className="tenant-detail">
      <div className="tenant-panel">
        <h2>Active records</h2>
        {sections.map(key => <button key={key} onClick={() => open(key)}>
          <Icon name={icons[key]} />{labels[key]}<b>{counts[key]}</b><Icon name="arrow" />
        </button>)}
      </div>
      {data.is_company_admin && <div className="tenant-panel">
        <h2>Subscription</h2>
        {subscription && plan ? <>
          <div className="tenant-plan"><strong>{plan.name}</strong><span>{subscription.status}</span></div>
          <p>{plan.currency} {plan.price} · {plan.cycle}</p>
          <p>{plan.monthly_visit_limit.toLocaleString()} visits per month · {plan.storage_gb} GB storage</p>
          {until && <p>{subscription.status === 'grace' ? 'Grace ends' : 'Paid through'} {new Date(until).toLocaleDateString(undefined, { dateStyle: 'medium' })}</p>}
        </> : <p>No verified plan details available.</p>}
        <CustomerPortal />
      </div>}
    </div>
  </>
}

