import { RouterProvider } from 'react-router-dom'
import { AppProviders } from './providers'
import { router } from './router'
import { ApiToaster } from '@/shared/components/feedback/ApiToaster'

export default function App() {
  return (
    <AppProviders>
      <RouterProvider router={router} />
      <ApiToaster />
    </AppProviders>
  )
}
