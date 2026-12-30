import { useEffect, useState } from 'react'
import { getJson } from '@/shared/services/api/client'
import { stripeLink } from './client'

export function CustomerPortal() {
  const [portal, setPortal] = useState('')
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    getJson(
      'billing/portal/',
      (value): value is { url: string | null } =>
        stripeLink(value, true) ||
        (!!value && typeof value === 'object' && 'url' in value && value.url === null),
      controller.signal,
    ).then(
      (result) => {
        if (!controller.signal.aborted) setPortal(result.url ?? '')
      },
      () => {
        if (!controller.signal.aborted) setFailed(true)
      },
    )
    return () => controller.abort()
  }, [])

  if (failed) {
    return (
      <p role="alert" className="rounded-lg bg-(--alert-bg) px-4 py-3 text-sm text-destructive">
        Billing portal unavailable. Try again later.
      </p>
    )
  }

  return portal ? (
    <a
      className="text-sm font-semibold text-primary underline-offset-4 hover:underline"
      href={portal}
      rel="noreferrer"
    >
      Manage subscription with Stripe ↗
    </a>
  ) : null
}

export function CheckoutReturn({ canceled }: { canceled: boolean }) {
  return (
    <section className="mx-auto my-auto w-full max-w-[26.5rem] space-y-4">
      <h1 className="text-3xl font-semibold tracking-tight text-foreground">
        {canceled ? 'Checkout canceled' : 'Check your inbox'}
      </h1>
      <p className="text-sm leading-relaxed text-muted-foreground">
        {canceled
          ? 'Your registration is saved. Use Continue to plans in your registration email to resume Checkout.'
          : 'Once Stripe confirms payment, VMS activates your company automatically. Look for “Set up your VMS account” in the administrator’s inbox. Use the link within 30 minutes to choose a password, then sign in.'}
      </p>
      <CustomerPortal />
      <div>
        <a
          className="text-sm font-semibold text-primary underline-offset-4 hover:underline"
          href="/"
        >
          {canceled ? 'Return to VMS' : 'Sign in to VMS'}
        </a>
      </div>
    </section>
  )
}
