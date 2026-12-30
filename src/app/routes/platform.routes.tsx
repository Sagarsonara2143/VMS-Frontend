import { Navigate, type RouteObject } from 'react-router-dom'
import { PermissionGuard } from '@/features/auth/guards/PermissionGuard'
import { ProtectedRoute } from '@/features/auth/guards/ProtectedRoute'
import { PlansPage } from '@/features/billing/pages/PlansPage'
import { CompaniesPage } from '@/features/platform/pages/CompaniesPage'
import { CompanyDetailsPage } from '@/features/platform/pages/CompanyDetailsPage'
import { PlatformLayout } from '@/layouts/PlatformLayout'

export const platformRoutes: RouteObject = {
  path: '/platform',
  element: (
    <ProtectedRoute requireProvider>
      <PlatformLayout />
    </ProtectedRoute>
  ),
  children: [
    { index: true, element: <Navigate to="/platform/companies" replace /> },
    { path: 'companies', element: <CompaniesPage /> },
    { path: 'companies/:companyId', element: <CompanyDetailsPage /> },
    {
      path: 'plans',
      element: (
        <PermissionGuard requireBilling redirectTo="/unauthorized">
          <PlansPage />
        </PermissionGuard>
      ),
    },
  ],
}
