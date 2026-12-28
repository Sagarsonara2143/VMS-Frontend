import { useEffect, useState } from 'react'
import { getJson } from '@/shared/services/api/client'
import { stripeLink } from './client'

export function CustomerPortal() {
  const [portal, setPortal] = useState('')
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    const controller = new AbortController()
    getJson('billing/portal/', (value): value is { url: string | null } =>
      stripeLink(value, true) || (!!value && typeof value === 'object' && 'url' in value && value.url === null),
    controller.signal).then(
      result => { if (!controller.signal.aborted) setPortal(result.url ?? '') },
      () => { if (!controller.signal.aborted) setFailed(true) },
    )
    return () => controller.abort()
  }, [])
  if (failed) return <p role="alert">Billing portal unavailable. Try again later.</p>
  return portal ? <a className="text-action" href={portal} rel="noreferrer">Manage subscription with Stripe ↗</a> : null
}

export function CheckoutReturn({ canceled }: { canceled: boolean }) {
  return <section>
    <h1>{canceled ? 'Checkout canceled' : 'Back from Checkout'}</h1>
    <p>{canceled ? 'You can return to the original link to finish checkout.'
      : 'Payment confirmation comes from Stripe. Company access still requires provider approval.'}</p>
    <CustomerPortal />
    <p><a className="text-action" href="/">Return to VMS</a></p>
  </section>
}
