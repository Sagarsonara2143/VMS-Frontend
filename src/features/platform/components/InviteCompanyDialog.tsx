import { validateInvitation, invitationLimits, companyCodePattern } from '../validation/invitation.validation'
import { useFormErrors } from '@/shared/components/forms/useFormErrors'
import { ApiError } from '@/shared/services/api/client'
import { useRef, useState, type FormEvent } from 'react'
import { authenticatedPost } from '@/features/auth/session'
import { validationMessage } from '@/shared/services/api/client'
import { Building2, Send } from 'lucide-react'

import { TextField } from '@/shared/components/forms/TextField'
import { Button } from '@/shared/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog'

type InviteCompanyDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function InviteCompanyDialog({
  open,
  onOpenChange,
}: InviteCompanyDialogProps) {
  const validation = useFormErrors()
  const sending = useRef(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [sent, setSent] = useState('')
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (sending.current) return
    const data = new FormData(event.currentTarget)
    const checked = validateInvitation(data)
    validation.setErrors(checked.errors)
    const invalid = Object.keys(checked.errors)[0]
    if (invalid) {
      event.currentTarget.querySelector<HTMLInputElement>('[name="' + invalid + '"]')?.focus()
      setError('Please correct the highlighted fields.')
      return
    }
    sending.current = true
    setBusy(true)
    setError('')
    validation.clear()
    setSent('')
    try {
      await authenticatedPost('tenants/invitations/', checked.values, (value): value is { accepted: true } =>
        !!value && typeof value === 'object' && 'accepted' in value && value.accepted === true,
        new AbortController().signal)
      setSent('Invitation sent to ' + checked.values.admin_email + '. They can open the email to register their company.')
    } catch (cause) {
      const fields = validation.capture(cause)
      const first = Object.keys(fields)[0]
      if (first) document.getElementsByName(first)[0]?.focus()
      setError(cause instanceof ApiError && cause.status === 429
        ? 'Please wait ' + (cause.retryAfter ?? 60) + ' seconds before sending another invitation.'
        : first ? 'Please correct the highlighted fields.' : validationMessage(cause) || 'Could not send the invitation. Please try again.')
    } finally {
      sending.current = false
      setBusy(false)
    }
  }
  return (
    <Dialog open={open} onOpenChange={(next: boolean) => { if (!busy) { setSent(''); setError(''); onOpenChange(next) } }}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] gap-0 overflow-y-auto rounded-xl border border-slate-200/90 bg-white p-0 shadow-xl sm:max-w-lg">
        <DialogHeader className="border-b border-slate-100 px-5 py-4 pr-12 text-left sm:px-6">
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="grid size-9 shrink-0 place-items-center rounded-md bg-[#0b362c] text-emerald-100 ring-1 ring-emerald-400/20"
            >
              <Building2 className="size-4" />
            </span>
            <div className="min-w-0 space-y-0.5">
              <DialogTitle className="text-base font-semibold tracking-tight text-slate-950">
                Invite company
              </DialogTitle>
              <DialogDescription className="text-xs text-slate-500">
                Send an onboarding invitation to a new organization.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form
          noValidate
          onSubmit={submit}
          className="px-5 py-5 sm:px-6"
        >
          <fieldset
            disabled={busy || !!sent}
            className="m-0 grid min-w-0 grid-cols-1 gap-4 border-0 p-0 disabled:opacity-75 sm:grid-cols-2 [&_input]:rounded-md [&_textarea]:rounded-md"
          >
            <div className="sm:col-span-2">
              <TextField
                id="invite-company-name"
                name="name"
                error={validation.errors.name}
                label="Company name"
                placeholder="e.g., Acme Group"
                required
                maxLength={invitationLimits.name}
              />
            </div>

            <div className="space-y-1.5">
              <TextField
                id="invite-company-code"
                name="code"
                error={validation.errors.code}
                label="Company code"
                placeholder="e.g., acme-group"
                required
                pattern={companyCodePattern}
                maxLength={invitationLimits.code}
              />
              <p className="text-[11px] text-slate-400">Used in workspace URLs</p>
            </div>

            <div className="space-y-1.5">
              <TextField
                id="invite-admin-email"
                name="admin_email"
                error={validation.errors.admin_email}
                type="email"
                label="Administrator email"
                placeholder="admin@company.com"
                required
                maxLength={invitationLimits.admin_email}
              />
              <p className="text-[11px] text-slate-400">Receives setup link</p>
            </div>
          </fieldset>

          {error && <p role="alert" className="mt-3 text-sm text-destructive">{error}</p>}
          {sent && <p role="status" className="mt-3 text-sm text-primary">{sent}</p>}
          <DialogFooter className="mt-7 gap-2 border-t border-slate-100 pt-5 sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="h-10 w-full rounded-md border-slate-200 px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50 sm:w-auto"
            >
              {sent ? 'Done' : 'Cancel'}
            </Button>

            <Button
              type="submit"
              disabled={busy || !!sent}
              variant="primaryAction"
              className="h-10 w-full gap-2 rounded-md bg-[#0b362c] px-4 text-xs font-semibold text-white hover:bg-[#092c24] disabled:opacity-50 sm:w-auto"
            >
              <Send className="size-3.5" aria-hidden="true" />
              {busy ? 'Sending…' : 'Send invitation'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}