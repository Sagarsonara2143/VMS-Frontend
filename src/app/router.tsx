import { createBrowserRouter } from 'react-router-dom'
import { AuthLayout } from '@/layouts/AuthLayout'
import { NotFoundPage } from '@/shared/components/feedback/NotFoundPage'
import { PageLoader } from '@/shared/components/feedback/PageLoader'
import { RouteErrorPage } from '@/shared/components/feedback/RouteErrorPage'
import { UnauthorizedPage } from '@/shared/components/feedback/UnauthorizedPage'
import { authRoutes, onboardingRoutes, planSelectionRoutes } from './routes/auth.routes'
import { platformRoutes } from './routes/platform.routes'
import { RootRoute } from './routes/RootRoute'
import { HomeRedirect } from './routes/RouteViews'
import { tenantRoutes } from './routes/tenant.routes'

export const router = createBrowserRouter([
  {
    element: <RootRoute />,
    errorElement: <RouteErrorPage />,
    hydrateFallbackElement: <PageLoader />,
    children: [
      { path: '/', element: <HomeRedirect /> },
      authRoutes,
      onboardingRoutes,
      planSelectionRoutes,
      platformRoutes,
      tenantRoutes,
      {
        element: <AuthLayout />,
        children: [
          { path: '/unauthorized', element: <UnauthorizedPage /> },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
])
