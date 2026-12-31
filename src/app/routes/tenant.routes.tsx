import { Outlet, type RouteObject } from 'react-router-dom'
import { ProtectedRoute } from '@/features/auth/guards/ProtectedRoute'

export const tenantRoutes: RouteObject = {
  path: '/workspace',
  element: (
    <ProtectedRoute>
      <Outlet />
    </ProtectedRoute>
  ),
  children: [
    {
      lazy: async () => ({ Component: (await import('@/layouts/TenantLayout')).TenantLayout }),
      children: [
        {
          index: true,
          lazy: async () => ({
            Component: (await import('@/features/tenants/pages/TenantWorkspacePage')).TenantWorkspacePage,
          }),
        },
        {
          path: 'applications',
          lazy: async () => ({
            Component: (await import('@/features/tenants/pages/TenantApplicationsPage')).TenantApplicationsPage,
          }),
        },
        {
          path: 'subscription',
          lazy: async () => ({
            Component: (await import('@/features/billing/pages/SubscriptionPage')).SubscriptionPage,
          }),
        },
      ],
    },
  ],
}
