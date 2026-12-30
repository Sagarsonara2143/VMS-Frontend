import { validatePlan } from '../validation/plan.validation'
import { useFormErrors } from '@/shared/components/forms/useFormErrors'
import { FormSelect } from '@/shared/components/forms/FormSelect'
import { useState, type FormEvent } from 'react'
import { AlertCircle, Layers, LoaderCircle, Plus } from 'lucide-react'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog'
import { createPlan, type Plan } from '../client'
import { currencies, limitKeys, limits, modules, planFields } from '../plans'
import { useBillingAction } from '../hooks/useBillingAction'
import { cn } from '@/shared/utils/cn'

type Defaults = { source?: Plan; cycle: Plan['cycle']; errors?: Record<string, string> }

const fieldLabel = 'grid min-w-0 content-start gap-2 text-sm font-semibold text-foreground'
const inputMatch =
  'h-11 w-full rounded-md border-border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground tabular-nums shadow-xs transition-colors focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30'
const groupHeading = 'text-[11px] font-semibold tracking-wider text-slate-400 uppercase'
const threeColRow = 'grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-3'

function chunkBy<T>(items: T[], size: number): T[][] {
  const rows: T[][] = []
  for (let i = 0; i < items.length; i += size) {
    rows.push(items.slice(i, i + size))
  }
  return rows
}

export function PlanFields({ source, cycle, errors = {} }: Defaults) {
  const limitRows = chunkBy(limitKeys, 3)

  return (
    <div className="min-w-0 space-y-6">
      {Object.keys(errors).length > 0 && (
        <div role="alert" className="rounded-md border border-destructive/20 bg-destructive/5 p-3 text-sm text-destructive">
          <p className="mb-2 font-semibold">Review these fields</p>
          <ul className="space-y-1">
            {Object.entries(errors).map(([field, message]) => (
              <li key={field}><strong className="capitalize">{field.replaceAll('_', ' ')}</strong> — {message}</li>
            ))}
          </ul>
        </div>
      )}
      {/* Identity */}
      <div className="space-y-3">
        <p className={groupHeading}>Identity</p>
        <div className="grid min-w-0 grid-cols-1 gap-5 sm:grid-cols-2">
          <label className={fieldLabel}>
            <span>Plan name</span>
            <Input
              aria-invalid={!!errors.name}
              name="name"
              defaultValue={source?.name}
              placeholder="e.g., Professional"
              maxLength={100}
              required
              pattern=".*\S.*"
              className={inputMatch}
            />
          </label>

          <div className="space-y-1">
            <label className={fieldLabel}>
              <span>{source ? 'New plan code' : 'Plan code'}</span>
              <Input
                aria-invalid={!!errors.code}
                name="code"
                placeholder="e.g., pro-monthly"
                maxLength={40}
                required
                pattern="[a-z0-9][a-z0-9_\-]*"
                title="Start with a lowercase letter or digit. Use lowercase letters, digits, underscores or hyphens."
                className={cn(inputMatch, 'font-mono text-sm')}
              />
            </label>
            <p className="text-[11px] text-slate-400">Unique identifier for this plan</p>
          </div>
        </div>
      </div>

      {/* Pricing & schedule (3 fields per row) */}
      <div className="space-y-3 border-t border-border/60 pt-4">
        <p className={groupHeading}>Pricing &amp; schedule</p>
        <div className={threeColRow}>
          <label className={fieldLabel}>
            <span>Price per cycle</span>
            <Input
              aria-invalid={!!errors.price}
              name="price"
              type="number"
              min="0.01"
              max="999999.99"
              step="0.01"
              defaultValue={source?.price}
              placeholder="2499"
              required
              className={inputMatch}
            />
          </label>

          <label className={fieldLabel}>
            <span>Currency</span>
            <FormSelect className="border-border bg-background shadow-xs" name="currency" label="Currency" defaultValue={source?.currency ?? 'INR'} required
              options={currencies.map((currency) => ({ value: currency, label: currency }))} />
          </label>

          <label className={fieldLabel}>
            <span>Billing cycle</span>
            <FormSelect className="border-border bg-background shadow-xs" name="cycle" label="Billing cycle" defaultValue={source?.cycle ?? cycle}
              options={[{ value: 'monthly', label: 'Monthly' }, { value: 'annual', label: 'Annual' }]} />
          </label>
        </div>
      </div>

      {/* Usage limits (3 fields per row) */}
      <div className="space-y-3 border-t border-border/60 pt-4">
        <p className={groupHeading}>Usage limits</p>
        <div className="space-y-3">
          {limitRows.map((row, rowIndex) => (
            <div key={rowIndex} className={threeColRow}>
              {row.map((field) => (
                <label key={field} className={fieldLabel}>
                  <span>
                    {limits[field]}
                    {field === 'grace_days' ? ' (days)' : field === 'storage_gb' ? ' (GB)' : ''}
                  </span>
                  <Input
                    aria-invalid={!!errors[field]}
                    name={field}
                    type="number"
                    required
                    min={field === 'grace_days' ? 0 : 1}
                    max={field === 'grace_days' ? 30 : 2147483647}
                    defaultValue={source?.[field] ?? (field === 'grace_days' ? 3 : undefined)}
                    className={inputMatch}
                  />
                </label>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Included modules (plain checkbox + text in one row) */}
      <div className="space-y-2.5 border-t border-border/60 pt-4">
        <div className="flex items-center justify-between gap-2">
          <p className={groupHeading}>Included modules</p>
          <span className="text-[11px] text-slate-400">Select at least one</span>
        </div>
        <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-3">
          {Object.entries(modules).map(([key, name]) => (
            <label
              key={key}
              className="flex min-h-8 min-w-0 cursor-pointer items-start gap-2.5 text-sm leading-6 font-medium text-foreground"
            >
              <input
                className="mt-1 size-4 shrink-0 rounded accent-primary"
                type="checkbox"
                name="modules"
                value={key}
                defaultChecked={source?.modules.includes(key)}
              />
              <span>{name}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Publishing preferences (plain checkbox + text in one row) */}
      <div className="space-y-2.5 border-t border-border/60 pt-4">
        <p className={groupHeading}>Publishing preferences</p>
        <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2">
          <label className="flex min-h-8 min-w-0 cursor-pointer items-start gap-2.5 text-sm leading-6 font-medium text-foreground">
            <input
              className="mt-1 size-4 shrink-0 rounded accent-primary"
              type="checkbox"
              name="is_visible"
              defaultChecked={source?.is_visible ?? true}
            />
            <span>Publish in registration</span>
          </label>

          <label className="flex min-h-8 min-w-0 cursor-pointer items-start gap-2.5 text-sm leading-6 font-medium text-foreground">
            <input
              className="mt-1 size-4 shrink-0 rounded accent-primary"
              type="checkbox"
              name="featured"
              defaultChecked={source?.featured}
            />
            <span>Mark as featured plan</span>
          </label>
        </div>
      </div>
    </div>
  )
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

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !busy) close()
      }}
    >
      <DialogContent
        showCloseButton={!busy}
        className="max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] min-w-0 gap-0 overflow-hidden rounded-2xl border border-border bg-card p-0 shadow-2xl sm:max-w-2xl"
      >
        <form
          noValidate
          onSubmit={submit}
          onChange={() => {
            setValidation('')
            clearError()
          }}
          className="flex max-h-[calc(100dvh-2rem)] min-h-0 min-w-0 flex-col"
        >
          <DialogHeader className="shrink-0 border-b border-border/60 px-6 py-6 pr-12 text-left">
            <div className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className="grid size-11 shrink-0 place-items-center rounded-xl bg-sidebar text-sidebar-foreground ring-1 ring-primary/20"
              >
                <Layers className="size-5" />
              </span>
              <div className="min-w-0 space-y-1">
                <DialogTitle className="text-lg font-semibold tracking-tight text-foreground">
                  {source ? 'Revise terms' : 'Create plan'}
                </DialogTitle>
                <DialogDescription className="text-sm text-muted-foreground">
                  {source
                    ? 'Use a new code. Saving retires the previous offer; existing subscribers keep their pricing.'
                    : 'Set pricing, usage limits, and visibility for this subscription plan.'}
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 py-6">
            <fieldset disabled={busy} className="m-0 min-w-0 border-0 p-0 disabled:opacity-75">
              <PlanFields source={source} cycle={cycle} errors={fieldValidation.errors} />
            </fieldset>
          </div>

          <DialogFooter className="mx-0 mb-0 mt-0 shrink-0 flex-col gap-3 border-t border-border/60 bg-muted/40 px-6 py-5 sm:flex-col sm:justify-end">
            {message && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-800"
              >
                <AlertCircle className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
                <span>{message}</span>
              </div>
            )}

            <div className="flex w-full flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                disabled={busy}
                onClick={close}
                className="h-11 w-full px-5 text-sm font-semibold sm:w-auto"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primaryAction"
                disabled={busy}
                className="h-11 w-full gap-2 bg-sidebar px-5 text-sm font-semibold text-sidebar-foreground hover:bg-sidebar/90 sm:w-auto"
              >
                {busy ? <LoaderCircle className="size-4 animate-spin" /> : <Plus aria-hidden="true" className="size-4" />}
                {busy ? 'Saving…' : source ? 'Save New Terms' : 'Create Plan'}
              </Button>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}