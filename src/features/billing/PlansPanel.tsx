import { PageHeader } from '@/shared/components/PageHeader'
import { useState } from 'react'
import { Info, LoaderCircle } from 'lucide-react'
import { PageActions } from '@/shared/components/PageActions'
import { Button } from '@/shared/components/ui/button'
import { publish, type Plan } from './client'
import { PlanActions } from './components/PlanActions'
import { PlanFormDialog } from './components/PlanFormDialog'
import { PlanGrid } from './components/PlanGrid'
import { useBillingAction } from './hooks/useBillingAction'
import { usePlans } from './hooks/usePlans'
import { downloadPlans, filterPlans, pageSize } from './plans'

const metrics = ['Active plans', 'Subscribed companies', 'Active Professional subscriptions', 'Active Basic subscriptions', 'Monthly recurring revenue']

function PlansStats() {
  return (
    <section aria-label="Subscription overview" className="rounded-xl border bg-card py-3">
      <dl className="grid grid-cols-2 gap-y-3 @xl:grid-cols-3 @4xl:grid-cols-5">
        {metrics.map((label) => (
          <div key={label} className="flex flex-col justify-between border-l px-4 odd:border-0 @xl:odd:border-l @xl:nth-[3n+1]:border-0 @4xl:nth-[3n+1]:border-l @4xl:first:border-0">
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="mt-1 text-lg font-semibold leading-5">
              <span aria-hidden="true">—</span><span className="sr-only">Unavailable</span>
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-2 flex items-center gap-1.5 px-4 text-xs text-muted-foreground">
        <Info className="size-3.5 shrink-0" aria-hidden="true" />Subscription statistics are unavailable.
      </p>
    </section>
  )
}

export function PlansPanel() {
  const { plans, failure, retry } = usePlans()
  const { busy, run, error, clearError } = useBillingAction()
  const [editor, setEditor] = useState<{ source?: Plan }>()
  const [cycle, setCycle] = useState<Plan['cycle']>('monthly')
  const [page, setPage] = useState(1)
  const [notice, setNotice] = useState('')
  const matching = plans && filterPlans(plans, cycle)
  const offset = (page - 1) * pageSize

  function changeCycle(next: Plan['cycle']) {
    setCycle(next)
    setPage(1)
    setNotice('')
    clearError()
  }

  function open(source?: Plan) {
    setNotice('')
    clearError()
    setEditor({ source })
  }

  function update(plan: Plan) {
    const original = plans?.find(saved => saved.id === plan.id)
    if (!original) return
    setNotice('')
    void run(async (signal) => {
      await publish(plan, signal, original)
      if (!signal.aborted) {
        setNotice(plan.name + ' updated.')
        retry()
      }
    })
  }

  return (
    <>
      <PageHeader title="Plans and pricing"
        description="Manage subscription prices, usage limits and registration visibility." />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label="Billing cycle" className="flex flex-wrap gap-1 rounded-lg border bg-card p-1">
          {(['monthly', 'annual'] as const).map((value) => (
            <Button type="button" key={value} size="sm" variant={cycle === value ? 'default' : 'ghost'}
              aria-pressed={cycle === value} disabled={busy} onClick={() => changeCycle(value)}>
              {value === 'monthly' ? 'Monthly billing' : 'Annual billing'}
            </Button>
          ))}
        </div>
        <PageActions
          csv={{
            scope: 'Export all ' + cycle + ' plans across all pages',
            disabled: !matching?.length || busy,
            onClick: () => { if (matching) downloadPlans(matching, cycle) },
          }}
          primary={{ label: 'Create Plan', disabled: busy, onClick: () => open() }}
        />
      </div>
      <PlansStats />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-semibold">
          {cycle === 'monthly' ? 'Monthly plans' : 'Annual plans'}
          {matching && <span className="ml-2 rounded-full bg-primary/10 px-2 py-0.5 text-xs text-primary">{matching.length}</span>}
        </h2>
        <span className="text-xs text-muted-foreground">CSV includes all {cycle} plans</span>
      </div>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      {(busy || notice) && (
        <p role="status" className="flex items-center gap-2 text-sm text-primary">
          {busy ? <><LoaderCircle className="size-4 animate-spin" />Updating plan…</> : notice}
        </p>
      )}
      <PlanGrid variant="admin" plans={matching?.slice(offset, offset + pageSize)} failure={failure} retry={retry}
        range={{ total: matching?.length ?? 0, pageSize, itemLabel: 'plans' }}
        page={page} navigate={setPage} disabled={busy} hasNext={!!matching && matching.length > offset + pageSize}
        empty={plans?.length ? 'No ' + cycle + ' plans. Switch billing cycles or create a plan.' : 'No plans yet. Create your first plan to get started.'}>
        {(plan) => <PlanActions plan={plan} busy={busy} revise={() => open(plan)} update={update} />}
      </PlanGrid>
      {editor && (
        <PlanFormDialog source={editor.source} cycle={cycle} close={() => setEditor(undefined)}
          saved={(plan) => {
            setEditor(undefined)
            changeCycle(plan.cycle)
            setNotice(plan.name + (editor.source ? ' revised. Existing subscriber prices are unchanged.' : ' created.'))
            retry()
          }} />
      )}
    </>
  )
}
