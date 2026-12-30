import { createBrowserRouter } from 'react-router-dom'
import { AuthLayout } from '@/layouts/AuthLayout'
import { NotFoundPage } from '@/shared/components/feedback/NotFoundPage'
import { UnauthorizedPage } from '@/shared/components/feedback/UnauthorizedPage'
import { authRoutes, onboardingRoutes, planSelectionRoutes } from './routes/auth.routes'
import { LegacyLinkBridge } from './routes/LegacyLinkBridge'
import { platformRoutes } from './routes/platform.routes'
import { HomeRedirect } from './routes/RouteViews'
import { tenantRoutes } from './routes/tenant.routes'

export const router = createBrowserRouter([
  {
    element: <LegacyLinkBridge />,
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
