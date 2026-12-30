import { PlanSelectionLayout } from '@/layouts/PlanSelectionLayout'
import type { RouteObject } from 'react-router-dom'
import { CheckoutReturnPage } from '@/features/billing/pages/CheckoutReturnPage'
import { OnboardingLayout } from '@/layouts/OnboardingLayout'
import { AuthLayout } from '@/layouts/AuthLayout'
import {
  LoginRoute,
  RecoveryCodesRoute,
  RecoveryRoute,
  RegisterRoute,
  SubscribeRoute,
  VerifyMfaRoute,
} from './RouteViews'

export const authRoutes: RouteObject = {
  element: <AuthLayout />,
  children: [
    { path: '/login', element: <LoginRoute /> },

    { path: '/forgot-password', element: <RecoveryRoute /> },
    { path: '/reset-password', element: <RecoveryRoute /> },
    { path: '/invite', element: <RecoveryRoute /> },
    { path: '/verify-mfa', element: <VerifyMfaRoute /> },
    { path: '/recovery-codes', element: <RecoveryCodesRoute /> },

    { path: '/billing/return', element: <CheckoutReturnPage canceled={false} /> },
    { path: '/billing/cancel', element: <CheckoutReturnPage canceled={true} /> },
  ],
}

export const onboardingRoutes: RouteObject = {
  element: <OnboardingLayout />,
  children: [{ path: '/register', element: <RegisterRoute /> }],
}

export const planSelectionRoutes: RouteObject = {
  element: <PlanSelectionLayout />,
  children: [{ path: '/subscribe', element: <SubscribeRoute /> }],
}
