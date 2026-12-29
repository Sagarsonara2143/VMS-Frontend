import { CheckoutReturn } from '../CustomerPortal'

export function CheckoutReturnPage({ canceled }: { canceled: boolean }) {
  return <CheckoutReturn canceled={canceled} />
}
