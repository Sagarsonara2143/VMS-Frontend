import type { RouteObject } from 'react-router-dom'
import { ProtectedRoute } from '@/features/auth/guards/ProtectedRoute'
import { SubscriptionPage } from '@/features/billing/pages/SubscriptionPage'
import { TenantApplicationsPage } from '@/features/tenants/pages/TenantApplicationsPage'
import { CompanyWorkspace } from '@/features/tenants/CompanyWorkspace'
import { TenantLayout } from '@/layouts/TenantLayout'

export const tenantRoutes: RouteObject = {
  path: '/workspace',
  element: (
    <ProtectedRoute tenantOnly>
      <TenantLayout />
    </ProtectedRoute>
  ),
  children: [
    { index: true, element: <CompanyWorkspace /> },
    { path: 'applications', element: <TenantApplicationsPage /> },
    { path: 'subscription', element: <SubscriptionPage /> },
  ],
}
