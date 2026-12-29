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
    <h1>{canceled ? 'Checkout canceled' : 'Check your inbox'}</h1>
    <p>{canceled ? 'Your registration is saved. Use Continue to plans in your registration email to resume Checkout.'
      : 'Once Stripe confirms payment, VMS activates your company automatically. Look for “Set up your VMS account” in the administrator’s inbox. Use the link within 30 minutes to choose a password, then sign in.'}</p>
    <p><a className="primary" href="/">{canceled ? 'Return to VMS' : 'Sign in to VMS'}</a></p>
    <CustomerPortal />
  </section>
}
