import { useState } from 'react'
import { Building2, Plus } from 'lucide-react'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { CompanyApplications } from '@/features/tenants/CompanyApplications'
import { Button } from '@/shared/components/ui/button'
import { InviteCompanyDialog } from '../components/InviteCompanyDialog'

export function CompaniesPage() {
  const { identity, isProvider, canManageBilling } = useAuth()
  const [inviteOpen, setInviteOpen] = useState(false)
  const email = identity?.email ?? ''

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3.5">
          <span
            aria-hidden="true"
            className="grid size-11 shrink-0 place-items-center rounded-xl bg-accent text-primary shadow-xs"
          >
            <Building2 className="size-5" />
          </span>
          <div className="space-y-1">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Companies
            </h1>
            <p className="text-sm text-muted-foreground">
              Track registrations, subscriptions and company access across VMS.
            </p>
          </div>
        </div>

        {isProvider && (
          <Button
            type="button"
            onClick={() => setInviteOpen(true)}
            className="h-11 w-full gap-2 rounded-xl bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm transition-all hover:bg-[#084d42] hover:shadow active:scale-[0.99] sm:w-auto"
          >
            <Plus aria-hidden="true" className="size-4" />
            Invite Company
          </Button>
        )}
      </div>

      <CompanyApplications key={email} platform billing={canManageBilling} />

      {isProvider && (
        <InviteCompanyDialog open={inviteOpen} onOpenChange={setInviteOpen} />
      )}
    </div>
  )
}
