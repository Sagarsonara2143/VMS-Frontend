import { validateInvitation, invitationLimits, companyCodePattern } from '../validation/invitation.validation'
import { useFormErrors } from '@/shared/components/forms/useFormErrors'
import { ApiError } from '@/shared/services/api/client'
import { useRef, useState, type FormEvent } from 'react'
import { authenticatedPost } from '@/features/auth/session'
import { validationMessage } from '@/shared/services/api/client'
import { Building2 } from 'lucide-react'

import { TextField } from '@/shared/components/forms/TextField'
import { FormDialog } from '@/shared/components/forms/FormDialog'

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
  return <FormDialog open={open} onOpenChange={next => { setSent(''); setError(''); onOpenChange(next) }}
    title="Invite company" description="Send an onboarding invitation to a new organization." icon={Building2}
    busy={busy} disabled={!!sent} error={error} message={sent} noValidate onSubmit={submit}
    submitLabel="Send invitation" busyLabel="Sending…" cancelLabel={sent ? 'Done' : 'Cancel'}>
            <div>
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
  </FormDialog>
}
