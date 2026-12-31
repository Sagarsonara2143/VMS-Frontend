import { validatePlan } from '../validation/plan.validation'
import { useFormErrors } from '@/shared/components/forms/useFormErrors'
import { FormSelect } from '@/shared/components/forms/FormSelect'
import { useState, type FormEvent } from 'react'
import { Layers } from 'lucide-react'
import { TextField } from '@/shared/components/forms/TextField'
import { FormCheckbox, FormDialog } from '@/shared/components/forms/FormDialog'
import { createPlan, type Plan } from '../client'
import { currencies, limitKeys, limits, modules, planFields } from '../plans'
import { useBillingAction } from '../hooks/useBillingAction'

type Defaults = { source?: Plan; cycle: Plan['cycle']; errors?: Record<string, string> }

const fieldLabel = 'grid min-w-0 content-start gap-2 text-sm font-semibold text-foreground'
const groupHeading = 'text-[11px] font-semibold tracking-wider text-slate-400 uppercase'
const fieldRows = 'grid min-w-0 grid-cols-1 gap-4'

function chunkBy<T>(items: T[], size: number): T[][] {
  const rows: T[][] = []
  for (let i = 0; i < items.length; i += size) {
    rows.push(items.slice(i, i + size))
  }
  return rows
}

export function PlanFields({ source, cycle, errors = {} }: Defaults) {
  const limitRows = chunkBy(limitKeys, 3)
  return <div className="min-w-0 space-y-6">
    <div className="space-y-3">
      <p className={groupHeading}>Identity</p>
      <div className="grid min-w-0 grid-cols-1 gap-4">
        <TextField id="plan-name" label="Plan name" name="name" defaultValue={source?.name} error={errors.name}
          placeholder="e.g., Professional" maxLength={100} required pattern={String.raw`.*\S.*`} />
        <div className="space-y-1.5">
          <TextField id="plan-code" label={source ? 'New plan code' : 'Plan code'} name="code" error={errors.code}
            placeholder="e.g., pro-monthly" maxLength={40} required pattern={String.raw`[a-z0-9][a-z0-9_\-]*`}
            title="Start with a lowercase letter or digit. Use lowercase letters, digits, underscores or hyphens." />
          <p className="text-xs text-muted-foreground">Unique identifier for this plan</p>
        </div>
      </div>
    </div>
    <div className="space-y-3 border-t border-border pt-4">
      <p className={groupHeading}>Pricing &amp; schedule</p>
      <div className={fieldRows}>
        <TextField id="plan-price" label="Price per cycle" name="price" type="number" min="0.01" max="999999.99" step="0.01"
          defaultValue={source?.price} placeholder="2499" required error={errors.price} />
        <label className={fieldLabel}>Currency
          <FormSelect name="currency" label="Currency" defaultValue={source?.currency ?? 'INR'} required
            options={currencies.map(currency => ({ value: currency, label: currency }))} />
        </label>
        <label className={fieldLabel}>Billing cycle
          <FormSelect name="cycle" label="Billing cycle" defaultValue={source?.cycle ?? cycle}
            options={[{ value: 'monthly', label: 'Monthly' }, { value: 'annual', label: 'Annual' }]} />
        </label>
      </div>
    </div>
    <div className="space-y-3 border-t border-border pt-4">
      <p className={groupHeading}>Usage limits</p>
      <div className="space-y-3">
        {limitRows.map((row, index) => <div key={index} className={fieldRows}>
          {row.map(field => <TextField key={field} id={'plan-' + field} name={field} type="number" required
            label={limits[field] + (field === 'grace_days' ? ' (days)' : field === 'storage_gb' ? ' (GB)' : '')}
            min={field === 'grace_days' ? 0 : 1} max={field === 'grace_days' ? 30 : 2147483647}
            defaultValue={source?.[field] ?? (field === 'grace_days' ? 3 : undefined)} error={errors[field]} />)}
        </div>)}
      </div>
    </div>
    <div className="space-y-3 border-t border-border pt-4">
      <div className="flex items-center justify-between gap-2"><p className={groupHeading}>Included modules</p>
        <span className="text-xs text-muted-foreground">Select at least one</span></div>
      {errors.modules && <p role="alert" className="text-xs text-destructive">{errors.modules}</p>}
      <div className="grid grid-cols-1 gap-4">
        {Object.entries(modules).map(([key, name]) => <FormCheckbox key={key} name="modules" value={key} label={name} defaultChecked={source?.modules.includes(key)} />)}
      </div>
    </div>
    <div className="space-y-3 border-t border-border pt-4">
      <p className={groupHeading}>Publishing preferences</p>
      <div className="grid grid-cols-1 gap-4">
        <FormCheckbox name="is_visible" label="Publish in registration" defaultChecked={source?.is_visible ?? true} />
        <FormCheckbox name="featured" label="Mark as featured plan" defaultChecked={source?.featured} />
      </div>
    </div>
  </div>
}

type Props = Defaults & { close: () => void; saved: (plan: Plan) => void }

export function PlanFormDialog({ source, cycle, close, saved }: Props) {
  const { busy, run, error, clearError } = useBillingAction()
  const fieldValidation = useFormErrors()
  const [validation, setValidation] = useState('')

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const form = event.currentTarget
    const data = new FormData(form)
    const errors = validatePlan(data, source?.code)
    fieldValidation.setErrors(errors)
    if (Object.keys(errors).length) {
      form.querySelector<HTMLElement>('[name="' + Object.keys(errors)[0] + '"]')?.focus()
      return
    }
    let payload
    try {
      payload = planFields(data, source)
    } catch (cause) {
      form
        .querySelector<HTMLInputElement>(data.has('modules') ? '[name="code"]' : '[name="modules"]')
        ?.focus()
      setValidation(cause instanceof Error ? cause.message : 'Review the plan fields.')
      return
    }
    void run(async (signal) => {
      let plan
      try { plan = await createPlan(payload, signal, source?.id) }
      catch (cause) { fieldValidation.capture(cause); throw cause }
      if (!signal.aborted) saved(plan)
    })
  }

  const message = validation || error

  return <FormDialog open onOpenChange={open => { if (!open) close() }}
    title={source ? 'Revise terms' : 'Create plan'}
    description={source ? 'Use a new code. Saving retires the previous offer; existing subscribers keep their pricing.'
      : 'Set pricing, usage limits, and visibility for this subscription plan.'}
    icon={Layers} busy={busy} error={message} onSubmit={submit} noValidate
    onChange={() => { setValidation(''); clearError() }}
    submitLabel={source ? 'Save New Terms' : 'Create Plan'} className="sm:max-w-2xl">
    <PlanFields source={source} cycle={cycle} errors={fieldValidation.errors} />
  </FormDialog>
}
