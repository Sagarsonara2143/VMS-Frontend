import { useNavigate, useOutletContext } from 'react-router-dom'
import { ArrowRight, Building2, Contact, DoorOpen, Network, RefreshCw, Users } from 'lucide-react'
import type { useWorkspace } from './useWorkspace'
import { CustomerPortal } from '../billing/CustomerPortal'
import { MasterPanel } from '../masters/MasterPanel'
import { labels, type Resource } from '../masters/api'
import { RolePanel } from '../roles/RolePanel'
import { CompanyPicker } from './CompanyPicker'
import { useTenant } from './context'
import { sections, type Dashboard } from './dashboard'
import type { Company } from './directory'
import { PageHeader } from '@/shared/components/PageHeader'
import { Button } from '@/shared/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card'
import { MetricCard, MetricCardGrid } from '@/shared/components/data-display/MetricCard'
import { DataTable } from '@/shared/components/data-display/DataTable'
import { StatusBadge } from '@/shared/components/data-display/StatusBadge'

const icons = { branches: Building2, employees: Users, gates: DoorOpen, departments: Network, designations: Contact }

export function CompanyWorkspace() {
  const { selected } = useTenant()
  return selected ? <Workspace key={selected.id} company={selected} /> : <CompanyPicker />
}

function Workspace({ company }: { company: Company }) {
  const { screen, grants, data, status, refresh } = useOutletContext<ReturnType<typeof useWorkspace>>()
  const navigate = useNavigate()
  const description = company.name + ' · ' + company.code
  return <section className="@container min-w-0 space-y-4">
    {(screen === 'overview' || status !== 'ready') && <PageHeader
      title={screen === 'overview' ? company.name : screen === 'roles' ? 'Roles and access' : labels[screen]}
      description={description}
      actions={screen === 'overview' && <Button variant="outline" onClick={refresh} disabled={status === 'loading'}><RefreshCw />Refresh</Button>} />}
    {status === 'loading' ? <p role="status" className="rounded-lg border bg-card p-6 text-center text-sm">Loading your workspace…</p>
      : status === 'error' ? <p role="alert" className="text-sm text-destructive">Unable to load this workspace. Refresh to check access again.</p>
      : screen === 'overview' ? data
        ? <Overview data={data} manage={grants.includes('organization.manage')} open={key => navigate('?section=' + key)} />
        : <p className="text-sm text-muted-foreground">{grants.includes('roles.view') ? 'Open Roles and access to review company roles.' : 'Contact your administrator for workspace access.'}</p>
      : screen === 'roles' ? <RolePanel company={company.id} description={description} />
      : <MasterPanel key={screen} resource={screen} company={company.id} grants={grants} description={description} />}
  </section>
}

function Overview({ data, manage, open }: { data: Dashboard; manage: boolean; open: (resource: Resource) => void }) {
  const { counts, subscription } = data
  const plan = subscription?.terms
  const limits = { branches: plan?.branch_limit, employees: plan?.employee_limit, gates: plan?.gate_limit }
  const next = sections.find(key => !counts[key])
  const setup = manage && next
  const until = subscription?.status === 'grace' ? subscription.valid_until : subscription?.paid_through
  return <>
    <Card>
      <CardHeader>
        <CardTitle>{setup ? 'Set up your workspace' : 'Your organization'}</CardTitle>
        <CardDescription>{setup ? 'Set up ' + labels[setup].toLowerCase() + ' to complete your directory.' : 'Review active records and manage access at your locations.'}</CardDescription>
      </CardHeader>
      <CardContent><Button variant="primaryAction" onClick={() => open(setup || 'branches')}>{setup ? labels[setup] : 'View branches'}<ArrowRight /></Button></CardContent>
    </Card>
    <MetricCardGrid className="grid-cols-1 sm:grid-cols-3 xl:grid-cols-3">
      {(['branches', 'employees', 'gates'] as const).map(key => <MetricCard key={key} label={labels[key]} value={counts[key]} icon={icons[key]}
        subtitle={limits[key] ? 'of ' + limits[key] + ' available' : 'Active records'} onClick={() => open(key)} />)}
    </MetricCardGrid>
    <div className="grid items-start gap-4 xl:grid-cols-2">
      <DataTable label="Active records" rows={sections.map(key => ({ key, count: counts[key] }))} rowKey={row => row.key}
        columns={[
          { label: 'Directory', render: row => <Button variant="link" onClick={() => open(row.key)}>{labels[row.key]}</Button> },
          { label: 'Active records', align: 'right', render: row => row.count },
        ]} />
      {data.is_company_admin && <Card>
        <CardHeader><CardTitle>Subscription</CardTitle><CardDescription>Current plan and usage allowance.</CardDescription></CardHeader>
        <CardContent className="space-y-3">
          {subscription && plan ? <>
            <div className="flex flex-wrap items-center justify-between gap-2"><strong>{plan.name}</strong>
              <StatusBadge tone={subscription.status === 'active' ? 'active' : 'pending'} label={subscription.status} /></div>
            <p className="text-sm text-muted-foreground">{plan.currency} {plan.price} · {plan.cycle}</p>
            <p className="text-sm text-muted-foreground">{plan.monthly_visit_limit.toLocaleString()} visits per month · {plan.storage_gb} GB storage</p>
            {until && <p className="text-sm text-muted-foreground">{subscription.status === 'grace' ? 'Grace ends' : 'Paid through'} {new Date(until).toLocaleDateString(undefined, { dateStyle: 'medium' })}</p>}
          </> : <p className="text-sm text-muted-foreground">No verified plan details available.</p>}
          <CustomerPortal />
        </CardContent>
      </Card>}
    </div>
  </>
}
