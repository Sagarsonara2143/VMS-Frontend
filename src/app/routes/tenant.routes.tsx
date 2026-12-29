import type { RouteObject } from 'react-router-dom'
import { ProtectedRoute } from '@/features/auth/guards/ProtectedRoute'
import { SubscriptionPage } from '@/features/billing/pages/SubscriptionPage'
import { TenantApplicationsPage } from '@/features/tenants/pages/TenantApplicationsPage'
import { TenantWorkspacePage } from '@/features/tenants/pages/TenantWorkspacePage'
import { TenantLayout } from '@/layouts/TenantLayout'

export const tenantRoutes: RouteObject = {
  path: '/workspace',
  element: (
    <ProtectedRoute>
      <TenantLayout />
    </ProtectedRoute>
  ),
  children: [
    { index: true, element: <TenantWorkspacePage /> },
    { path: 'applications', element: <TenantApplicationsPage /> },
    { path: 'subscription', element: <SubscriptionPage /> },
  ],
}
