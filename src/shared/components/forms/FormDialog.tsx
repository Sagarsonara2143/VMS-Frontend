import type { ComponentProps, ReactNode } from 'react'
import { LoaderCircle, type LucideIcon } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '../ui/dialog'
import { Button } from '../ui/button'
import { cn } from '@/shared/utils/cn'

export function FormCheckbox({ label, className, ...props }: Omit<ComponentProps<'input'>, 'type'> & { label: string }) {
  return <label className={cn('flex min-h-8 min-w-0 cursor-pointer items-start gap-2.5 text-sm font-medium leading-6 text-foreground', className)}>
    <input {...props} type="checkbox" className="mt-1 size-4 shrink-0 rounded accent-primary" />
    <span>{label}</span>
  </label>
}

export function FormFields({ className, ...props }: ComponentProps<'fieldset'>) {
  return <fieldset {...props} className={cn('m-0 grid min-w-0 grid-cols-1 gap-4 border-0 p-0 disabled:opacity-75', className)} />
}

export function FormActions({ busy = false, disabled = false, submitLabel, busyLabel = 'Saving…', cancelLabel = 'Cancel', onCancel, icon: Icon, destructive = false, onPrimaryAction }: {
  busy?: boolean; disabled?: boolean; submitLabel: string; busyLabel?: string; cancelLabel?: string; onCancel?: () => void; icon?: LucideIcon; destructive?: boolean; onPrimaryAction?: () => void
}) {
  return <div className="flex w-full flex-col-reverse gap-2 sm:flex-row sm:justify-end">
    {onCancel && <Button type="button" variant="outline" disabled={busy} onClick={onCancel} className="h-11 w-full rounded-md px-5 text-sm sm:w-auto">{cancelLabel}</Button>}
    <Button type={onPrimaryAction ? 'button' : 'submit'} onClick={onPrimaryAction} variant={destructive ? 'destructive' : 'primaryAction'} disabled={busy || disabled} className="h-11 w-full rounded-md px-5 text-sm sm:w-auto">
      {busy ? <LoaderCircle aria-hidden="true" className="size-4 animate-spin" /> : Icon && <Icon aria-hidden="true" className="size-4" />}
      {busy ? busyLabel : submitLabel}
    </Button>
  </div>
}

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description: string
  icon?: LucideIcon
  children: ReactNode
  busy?: boolean
  disabled?: boolean
  submitDisabled?: boolean
  error?: string
  message?: string
  className?: string
  noValidate?: boolean
  onSubmit: ComponentProps<'form'>['onSubmit']
  onChange?: ComponentProps<'form'>['onChange']
} & Omit<ComponentProps<typeof FormActions>, 'onCancel'>

export function FormDialog({ open, onOpenChange, title, description, icon: Icon, children, busy = false, disabled = false,
  submitDisabled = false, error, message, className, onSubmit, onChange, noValidate, ...actions }: Props) {
  function close() { if (!busy) onOpenChange(false) }
  return <Dialog open={open} onOpenChange={next => { if (!busy) onOpenChange(next) }}>
    <DialogContent showCloseButton={!busy}
      onEscapeKeyDown={event => { if (busy) event.preventDefault() }} onInteractOutside={event => { if (busy) event.preventDefault() }}
      className={cn('max-h-[calc(100dvh-2rem)] min-w-0 gap-0 overflow-hidden rounded-xl border border-border bg-card p-0 shadow-xl sm:max-w-lg', className)}>
      <form onSubmit={onSubmit} onChange={onChange} noValidate={noValidate} className="flex max-h-[calc(100dvh-2rem)] min-h-0 min-w-0 flex-col">
        <DialogHeader className="shrink-0 border-b border-border px-5 py-4 pr-12 text-left sm:px-6">
          <div className="flex items-center gap-3">
            {Icon && <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-md bg-sidebar text-sidebar-foreground"><Icon className="size-4" /></span>}
            <div className="min-w-0 space-y-1"><DialogTitle className="text-base font-semibold tracking-tight">{title}</DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground">{description}</DialogDescription></div>
          </div>
        </DialogHeader>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5 sm:px-6">
          <FormFields disabled={busy || disabled}>{children}</FormFields>
        </div>
        <DialogFooter className="m-0 shrink-0 flex-col gap-3 border-t border-border bg-muted/40 px-5 py-4 sm:flex-col sm:px-6">
          {error && <p role="alert" className="w-full text-sm text-destructive">{error}</p>}
          {message && <p role="status" className="w-full text-sm text-primary">{message}</p>}
          <FormActions {...actions} busy={busy} disabled={disabled || submitDisabled} onCancel={close} />
        </DialogFooter>
      </form>
    </DialogContent>
  </Dialog>
}
