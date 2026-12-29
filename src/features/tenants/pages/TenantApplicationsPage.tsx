import { useAuth } from '@/features/auth/hooks/useAuth'
import { CompanyApplications } from '../CompanyApplications'

export function TenantApplicationsPage() {
  const { identity } = useAuth()
  return <CompanyApplications key={identity?.email} />
}
