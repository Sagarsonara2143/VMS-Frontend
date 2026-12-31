import { Navigate, Outlet, type RouteObject } from 'react-router-dom'
import { PermissionGuard } from '@/features/auth/guards/PermissionGuard'
import { ProtectedRoute } from '@/features/auth/guards/ProtectedRoute'

export const platformRoutes: RouteObject = {
  path: '/platform',
  element: (
    <ProtectedRoute requireProvider>
      <Outlet />
    </ProtectedRoute>
  ),
  children: [
    {
      lazy: async () => ({ Component: (await import('@/layouts/PlatformLayout')).PlatformLayout }),
      children: [
        { index: true, element: <Navigate to="/platform/companies" replace /> },
        {
          path: 'companies',
          lazy: async () => ({ Component: (await import('@/features/platform/pages/CompaniesPage')).CompaniesPage }),
        },
        {
          path: 'companies/:companyId',
          lazy: async () => ({
            Component: (await import('@/features/platform/pages/CompanyDetailsPage')).CompanyDetailsPage,
          }),
        },
        {
          element: (
            <PermissionGuard requireBilling redirectTo="/unauthorized">
              <Outlet />
            </PermissionGuard>
          ),
          children: [
            {
              path: 'plans',
              lazy: async () => ({ Component: (await import('@/features/billing/pages/PlansPage')).PlansPage }),
            },
          ],
        },
      ],
    },
  ],
}
