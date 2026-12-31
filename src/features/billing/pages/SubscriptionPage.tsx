import { CustomerPortal } from '../CustomerPortal'
import { PageHeader } from '@/shared/components/PageHeader'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card'

export function SubscriptionPage() {
  return <div className="min-w-0 space-y-4">
    <PageHeader title="Subscription and billing" description="Manage your company plan and billing details." />
    <Card>
      <CardHeader><CardTitle>Customer portal</CardTitle><CardDescription>Manage your company subscription through the Stripe customer portal.</CardDescription></CardHeader>
      <CardContent><CustomerPortal /></CardContent>
    </Card>
  </div>
}
