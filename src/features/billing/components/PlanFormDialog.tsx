import { useState, type FormEvent } from 'react'
import { LoaderCircle } from 'lucide-react'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/shared/components/ui/dialog'
import { createPlan, type Plan } from '../client'
import { currencies, limitKeys, limits, modules, planFields } from '../plans'
import { useBillingAction } from '../hooks/useBillingAction'

type Defaults = { source?: Plan; cycle: Plan['cycle'] }
const fields = 'grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2'
const label = 'grid min-w-0 content-start gap-1 text-xs font-medium'
const select = 'h-8 rounded-lg border border-input bg-background px-2 text-sm font-normal'

export function PlanFields({ source, cycle }: Defaults) {
  return (
    <>
      <fieldset className={fields}>
        <legend className="mb-2 font-semibold">General information</legend>
        <label className={label}>Plan name
          <Input name="name" defaultValue={source?.name} maxLength={100} required pattern=".*\S.*" />
        </label>
        <label className={label}>{source ? 'New plan code' : 'Plan code'}
          <Input name="code" placeholder="basic-monthly" maxLength={40} required pattern="[a-z0-9][a-z0-9_\-]*"
            title="Start with a lowercase letter or digit. Use lowercase letters, digits, underscores or hyphens." />
          <span className="font-normal text-muted-foreground">Lowercase letters, digits, hyphens or underscores.</span>
        </label>
        <div className="grid grid-cols-2 gap-3 sm:col-span-2 sm:grid-cols-3">
          <label className={label}>Price per cycle
            <Input name="price" type="number" min="0.01" max="999999.99" step="0.01" defaultValue={source?.price} required />
          </label>
          <label className={label}>Currency
            <select name="currency" className={select} defaultValue={source?.currency ?? 'INR'} required>
              {currencies.map((currency) => <option key={currency}>{currency}</option>)}
            </select>
          </label>
          <label className={label}>Billing cycle
            <select name="cycle" className={select} defaultValue={source?.cycle ?? cycle}>
              <option value="monthly">Monthly</option>
              <option value="annual">Annual</option>
            </select>
          </label>
        </div>
      </fieldset>
      <fieldset className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <legend className="mb-2 font-semibold">Usage limits</legend>
        {limitKeys.map((field) => (
          <label key={field} className={label}>
            {limits[field]}{field === 'grace_days' ? ' (days)' : field === 'storage_gb' ? ' (GB)' : ''}
            <Input name={field} type="number" required min={field === 'grace_days' ? 0 : 1}
              max={field === 'grace_days' ? 30 : 2147483647}
              defaultValue={source?.[field] ?? (field === 'grace_days' ? 3 : undefined)} />
          </label>
        ))}
      </fieldset>
      <fieldset className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
        <legend className="mb-2 font-semibold">Included modules <span className="text-xs font-normal text-muted-foreground">Choose at least one</span></legend>
        {Object.entries(modules).map(([key, name]) => (
          <label key={key} className="flex items-center gap-2">
            <input className="size-4 accent-primary" type="checkbox" name="modules" value={key} defaultChecked={source?.modules.includes(key)} />
            {name}
          </label>
        ))}
      </fieldset>
      <fieldset className="flex flex-wrap gap-x-5 gap-y-2">
        <legend className="mb-2 font-semibold">Publishing preferences</legend>
        <label className="flex items-center gap-2">
          <input className="size-4 accent-primary" type="checkbox" name="is_visible" defaultChecked={source?.is_visible ?? true} />
          Publish in registration
        </label>
        <label className="flex items-center gap-2">
          <input className="size-4 accent-primary" type="checkbox" name="featured" defaultChecked={source?.featured} />
          Mark as featured plan
        </label>
      </fieldset>
    </>
  )
}

type Props = Defaults & { close: () => void; saved: (plan: Plan) => void }

export function PlanFormDialog({ source, cycle, close, saved }: Props) {
  const { busy, run, error, clearError } = useBillingAction()
  const [validation, setValidation] = useState('')

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const form = event.currentTarget
    const data = new FormData(form)
    let payload
    try {
      payload = planFields(data, source)
    } catch (cause) {
      form.querySelector<HTMLInputElement>(data.has('modules') ? '[name="code"]' : '[name="modules"]')?.focus()
      setValidation(cause instanceof Error ? cause.message : 'Review the plan fields.')
      return
    }
    void run(async (signal) => {
      const plan = await createPlan(payload, signal, source?.id)
      if (!signal.aborted) saved(plan)
    })
  }

  return (
    <Dialog open onOpenChange={(open) => { if (!open && !busy) close() }}>
      <DialogContent showCloseButton={!busy} className="max-h-[92dvh] min-w-0 gap-0 overflow-hidden p-0 sm:max-w-xl">
        <form onSubmit={submit} onChange={() => { setValidation(''); clearError() }} className="flex max-h-[92dvh] min-h-0 min-w-0 flex-col">
          <DialogHeader className="shrink-0 gap-1 border-b p-4 pr-12 text-left">
            <DialogTitle>{source ? 'Revise terms' : 'Create plan'}</DialogTitle>
            <DialogDescription>
              {source ? 'Use a new code. Saving retires the previous offer. Existing subscribers keep their current pricing.'
                : 'Set the price, limits and visibility for this plan.'}
            </DialogDescription>
          </DialogHeader>
          <div className="min-h-0 overflow-y-auto overscroll-contain p-4">
            <fieldset disabled={busy} className="min-w-0 space-y-5">
              <PlanFields source={source} cycle={cycle} />
            </fieldset>
          </div>
          <div className="shrink-0 space-y-2 border-t p-4">
            {(validation || error) && <p role="alert" className="text-sm text-destructive">{validation || error}</p>}
            <div className="flex flex-wrap items-center justify-end gap-2">
              <Button type="button" variant="outline" disabled={busy} onClick={close}>Cancel</Button>
              <Button type="submit" variant="primaryAction" disabled={busy}>
                {busy && <LoaderCircle className="animate-spin" />}
                {busy ? 'Saving…' : source ? 'Save New Terms' : 'Create Plan'}
              </Button>
            </div>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
