import { RolePanel } from '@/features/roles/RolePanel'
import { CompanyPicker } from '../CompanyPicker'
import { useTenant } from '../context'

function SelectedCompanyRoles() {
  const { selected } = useTenant()
  return selected ? <RolePanel key={selected.id} company={selected.id} /> : null
}

export function TenantWorkspacePage() {
  return (
    <div className="space-y-6">
      <CompanyPicker />
      <SelectedCompanyRoles />
    </div>
  )
}
