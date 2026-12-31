import { useNavigate, useOutletContext } from 'react-router-dom'
import type { useWorkspace } from './useWorkspace'
import { Icon } from '@/shared/components/Icon'
import { CustomerPortal } from '../billing/CustomerPortal'
import { MasterPanel } from '../masters/MasterPanel'
import { labels, type Resource } from '../masters/api'
import { RolePanel } from '../roles/RolePanel'
import { CompanyPicker } from './CompanyPicker'
import { useTenant } from './context'
import { sections, type Dashboard } from './dashboard'
import type { Company } from './directory'
import './workspace.css'

const titles = { overview: 'Overview', ...labels, roles: 'Roles and access' }
const icons = {
  branches: 'building', employees: 'people', gates: 'gate',
  departments: 'network', designations: 'badge',
} as const

export function CompanyWorkspace() {
  const { selected } = useTenant()
  return selected ? <Workspace key={selected.id} company={selected} /> : <CompanyPicker />
}

function Workspace({ company }: { company: Company }) {
  const { screen, grants, data, status, refresh } = useOutletContext<ReturnType<typeof useWorkspace>>()
  const navigate = useNavigate()
  return <section className="tenant-home">
    <div className="workspace">
      <div className="tenant-title">
        <div><small>{screen !== 'overview' && company.name + ' · '}{company.code}</small><h1>{screen === 'overview' ? company.name : titles[screen]}</h1></div>
        {screen === 'overview' && <button className="text-action" onClick={refresh} disabled={status === 'loading'}>
          <Icon name="refresh" /> Refresh</button>}
      </div>
      {status === 'loading'
        ? <p role="status">Loading your workspace…</p> : status === 'error'
          ? <p role="alert">Unable to load this workspace. Refresh to check access again.</p>
          : screen === 'overview' ? data
            ? <Overview data={data} manage={grants.includes('organization.manage')} open={key => navigate('?section=' + key)} />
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
