import type { RouteObject } from 'react-router-dom'
import { CheckoutReturnPage } from '@/features/billing/pages/CheckoutReturnPage'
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
    { path: '/register', element: <RegisterRoute /> },
    { path: '/forgot-password', element: <RecoveryRoute /> },
    { path: '/reset-password', element: <RecoveryRoute /> },
    { path: '/invite', element: <RecoveryRoute /> },
    { path: '/verify-mfa', element: <VerifyMfaRoute /> },
    { path: '/recovery-codes', element: <RecoveryCodesRoute /> },
    { path: '/subscribe', element: <SubscribeRoute /> },
    { path: '/billing/return', element: <CheckoutReturnPage canceled={false} /> },
    { path: '/billing/cancel', element: <CheckoutReturnPage canceled={true} /> },
  ],
}
