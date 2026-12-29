import type { ReactNode } from 'react'
import { AuthProvider } from '@/features/auth/context/AuthProvider'
import { TooltipProvider } from '@/shared/components/ui/tooltip'

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <TooltipProvider>
      <AuthProvider>{children}</AuthProvider>
    </TooltipProvider>
  )
}
