
import { Info, Send } from 'lucide-react'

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
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] gap-6 overflow-y-auto rounded-xl p-5 sm:max-w-md sm:p-6">

        <DialogHeader className="space-y-1.5 pr-6 text-left">
          <DialogTitle className="text-xl font-semibold tracking-tight">
            Invite company
          </DialogTitle>

          <DialogDescription className="text-sm leading-relaxed">
            Send an onboarding invitation to a new company.
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={(event) => event.preventDefault()}
          className="space-y-5"
        >
          <fieldset
            disabled
            className="m-0 grid min-w-0 gap-4 border-0 p-0"
          >
            <TextField
              id="invite-company-name"
              name="name"
              label="Company name"
              placeholder="Enter company name"
              maxLength={200}
            />

            <TextField
              id="invite-company-code"
              name="code"
              label="Company code"
              placeholder="Enter company code"
              maxLength={64}
            />

            <TextField
              id="invite-admin-email"
              name="admin_email"
              type="email"
              label="Administrator email"
              placeholder="name@company.com"
              maxLength={254}
            />
          </fieldset>

          <div className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
            <Info
              className="mt-0.5 size-3.5 shrink-0"
              aria-hidden="true"
            />
            <p>Invitation sending is currently unavailable.</p>
          </div>

          <DialogFooter className="gap-2 border-t pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="h-10 w-full rounded-lg px-4 sm:w-auto"
            >
              Cancel
            </Button>

            <Button
              type="submit"
              disabled
              className="h-10 w-full gap-2 rounded-lg px-4 sm:w-auto"
            >
              <Send
                className="size-4"
                aria-hidden="true"
              />
              Send invitation
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
