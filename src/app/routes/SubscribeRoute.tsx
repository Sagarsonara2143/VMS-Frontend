import { ChoosePlanPage } from '@/features/billing/pages/ChoosePlanPage'
import { getPaymentToken } from './paymentLink'

export function SubscribeRoute() {
  return <ChoosePlanPage token={getPaymentToken()} />
}
