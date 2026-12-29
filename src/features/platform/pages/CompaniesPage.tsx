import { useAuth } from '@/features/auth/hooks/useAuth'
import { CompanyApplications } from '@/features/tenants/CompanyApplications'

export function CompaniesPage() {
  const { identity, canManageBilling } = useAuth()
  const email = identity?.email ?? ''

  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <h1 className="text-[clamp(1.8rem,2.5vw,2.55rem)] font-semibold leading-tight tracking-[-0.045em] text-foreground">
          Companies
        </h1>
        <p className="text-sm text-muted-foreground">
          Track registrations, subscriptions and company access across VMS.
        </p>
      </div>
      <CompanyApplications key={email} platform billing={canManageBilling} />
    </div>
  )
}
