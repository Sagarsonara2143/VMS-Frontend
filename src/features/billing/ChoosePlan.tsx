import { PlanCard } from './components/PlanCard'
import { useEffect, useRef, useState } from 'react'
import { ArrowRight, ChevronLeft, ChevronRight, Check, Clock, CreditCard, RefreshCw } from 'lucide-react'
import { Alert, AlertDescription } from '@/shared/components/ui/alert'
import { Button } from '@/shared/components/ui/button'
import { ApiError } from '@/shared/services/api/client'
import { offers, pay, resumeSelection, type Plan } from './client'

function problem(cause: unknown) {
  if (cause instanceof ApiError) {
    if (cause.status === 404) return 'We couldn’t open checkout. Try the latest payment link in your email.'
    if (cause.status === 409) return 'Your checkout details changed. Check your email for setup instructions or reload the plans.'
    if (cause.status === 429) return 'Please wait a few minutes before trying again.'
  }
  return 'Billing is temporarily unavailable. Use your email link to retry later.'
}

export function ChoosePlan({ token }: { token: string }) {
  const carousel = useRef<HTMLDivElement>(null)
  const [edges, setEdges] = useState({ previous: false, next: false })
  function measureCards() {
    const element = carousel.current
    if (element) setEdges({
      previous: element.scrollLeft > 2,
      next: element.scrollLeft + element.clientWidth < element.scrollWidth - 2,
    })
  }
  function browseCards(direction: number) {
    const element = carousel.current
    element?.scrollBy({ left: direction * (element.firstElementChild?.getBoundingClientRect().width ?? 300), behavior: 'smooth' })
  }
  const [cycle, setCycle] = useState<Plan['cycle']>('monthly')
  const [retry, setRetry] = useState(0)
  const [data, setData] = useState<Awaited<ReturnType<typeof offers>>>()
  const [selected, setSelected] = useState<Plan>()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => {
    const element = carousel.current
    if (!element) return
    const observer = new ResizeObserver(measureCards)
    observer.observe(element)
    return () => observer.disconnect()
  }, [data, cycle])


  useEffect(() => {
    let active = true
    async function loadOffers() {
      const first = await offers(token, 1)
      const plans = [...first.results]
      let next = first.has_next
      let number = 2
      while (next && active) {
        const result = await offers(token, number++)
        if (!result.results.length) throw new Error('Plan pagination returned no results.')
        plans.push(...result.results)
        next = result.has_next
      }
      const catalog = { ...first, results: plans, has_next: false }
      return { catalog, ...resumeSelection(catalog) }
    }
    loadOffers().then(
      (result) => {
        if (active) {
          setData(result.catalog)
          setCycle(result.cycle)
          setSelected(result.selected)
        }
      },
      (cause) => {
        if (!active) return
        if (cause instanceof ApiError && cause.status === 404) {
          setError('Open the latest payment link in your email. If it has expired, verify again using the same company code.')
        } else if (cause instanceof ApiError && [409, 429].includes(cause.status)) {
          setError(problem(cause))
        } else {
          setError('We couldn’t load plans right now. Try again or use the payment link in your email later.')
        }
      },
    )
    return () => {
      active = false
    }
  }, [token, retry])

  const visible = data?.results.filter(plan => plan.cycle === cycle) ?? []
  function switchCycle(value: Plan['cycle']) {
    if (!data || cycle === value) return
    setCycle(value)
    setError('')
    setSelected(data.results.find(plan => plan.cycle === value &&
      (!data.reserved_plan_id || data.reserved_plan_id === plan.id)))
    carousel.current?.scrollTo({ left: 0 })
  }

  function load() {
    setData(undefined)
    setSelected(undefined)
    setError('')
    setRetry((value) => value + 1)
  }

  async function checkout() {
    if (!selected || busy || (data?.reserved_plan_id && selected.id !== data.reserved_plan_id)) return
    setBusy(true)
    setError('')
    try {
      const { url } = await pay(token, selected.id)
      location.assign(url)
    } catch (cause) {
      setBusy(false)
      setError(problem(cause))
    }
  }

  const cycleToggle = (
    <div role="group" aria-label="Billing cycle" className="inline-flex w-fit shrink-0 gap-1 rounded-full border border-border bg-muted/50 p-1">
      {(['monthly', 'annual'] as const).map((value) => (
        <Button key={value} type="button" size="sm" disabled={busy}
          variant={cycle === value ? 'default' : 'ghost'} aria-pressed={cycle === value}
          className="rounded-full px-4" onClick={() => switchCycle(value)}>
          {value === 'monthly' ? 'Monthly' : 'Yearly'}
        </Button>
      ))}
    </div>
  )

  if (!data || !visible.length) {
    const loading = !data && !error
    const cycleName = cycle === 'annual' ? 'yearly' : 'monthly'
    return (
      <section className="mx-auto w-full max-w-6xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-2">
            <h1 className="text-3xl font-semibold tracking-tight">Choose your plan</h1>
            <p className="text-sm text-muted-foreground">Compare subscriptions and select the right plan for your organization.</p>
          </div>
          {cycleToggle}
        </div>
        <div className="flex min-h-64 flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/20 px-5 py-8 text-center">
          <span className="mb-4 grid size-12 place-items-center rounded-xl bg-primary/10 text-primary">
            {loading ? <Clock aria-hidden="true" className="size-6 animate-pulse" /> : <CreditCard aria-hidden="true" className="size-6" />}
          </span>
          <h2 className="text-lg font-semibold">{loading ? 'Loading available plans' : error ? 'Plans could not be loaded' : 'No ' + cycleName + ' plans available'}</h2>
          <p role="status" className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
            {loading ? 'Please wait while we retrieve the latest subscriptions.' : error || 'Try the other billing cycle to explore available plans, or check again later.'}
          </p>
          {!loading && <div className="mt-5 flex flex-wrap justify-center gap-2">
            {!error && <Button type="button" onClick={() => {
              switchCycle(cycle === 'annual' ? 'monthly' : 'annual')
            }} className="h-10 w-auto px-4">View {cycle === 'annual' ? 'monthly' : 'yearly'} plans</Button>}
            <Button type="button" variant="outline" onClick={load} className="h-10 w-auto gap-2 px-4">
              <RefreshCw aria-hidden="true" className="size-4" />{error ? 'Try again' : 'Check again'}
            </Button>
          </div>}
        </div>
      </section>
    )
  }

  return (
    <section className="mx-auto my-auto w-full max-w-6xl space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-semibold tracking-tight text-foreground">Choose your plan</h1>
        {cycleToggle}
      </div>
      <div>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Pay securely with Stripe. Your workspace activates automatically once payment is confirmed.
        </p>
      </div>

      {data.reserved_plan_id && <p className="rounded-md border bg-muted/50 p-3 text-sm text-muted-foreground">
        Your checkout is reserved. Other plans are shown for comparison only.
        {!selected && <button type="button" className="ml-2 font-semibold underline"
          onClick={() => switchCycle(resumeSelection(data).cycle)}>Return to reserved plan</button>}
      </p>}
      <div className="@container [&_article]:min-h-0 [&_article>div]:space-y-3 [&_article>div]:p-4 [&_article_dl]:gap-1.5 [&_article_ul]:gap-1.5 [&_article_h3]:text-xl">
        <div className="relative">
          {(edges.previous || edges.next) && <div className="mb-2 flex justify-end gap-2">
            <Button type="button" size="icon" variant="outline" aria-label="Previous plans"
              disabled={!edges.previous} onClick={() => browseCards(-1)} className="rounded-full"><ChevronLeft /></Button>
            <Button type="button" size="icon" variant="outline" aria-label="Next plans"
              disabled={!edges.next} onClick={() => browseCards(1)} className="rounded-full"><ChevronRight /></Button>
          </div>}
        <div ref={carousel} onScroll={measureCards} role="region" aria-label="Available subscription plans"
          tabIndex={0} className="flex min-w-0 snap-x snap-mandatory gap-5 overflow-x-auto px-1 pt-4 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">

          {visible.map((plan) => (
            <div key={plan.id} className={plan.id === selected?.id ? 'w-[290px] max-w-[90%] shrink-0 snap-start rounded-xl ring-1 ring-primary' : 'w-[290px] max-w-[90%] shrink-0 snap-start'}>
              <PlanCard plan={plan}>
                <Button type="button" variant={plan.id === selected?.id ? 'default' : 'outline'}
                  aria-pressed={plan.id === selected?.id} disabled={busy || (!!data.reserved_plan_id && data.reserved_plan_id !== plan.id)} className="h-11 w-full"
                  onClick={() => setSelected(plan)}>
                  {plan.id === selected?.id && <Check aria-hidden="true" className="size-4" />}
                  {plan.id === selected?.id ? 'Selected' : 'Select ' + plan.name}
                </Button>
              </PlanCard>
            </div>
          ))}
        </div>
        </div>
      </div>

      {error && (
        <div className="space-y-2">
          <Alert variant="destructive" className="border-destructive/20 bg-(--alert-bg)">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
          <button
            type="button"
            onClick={load}
            className="text-sm font-semibold text-primary underline-offset-4 hover:underline"
          >
            Reload plans
          </button>
        </div>
      )}

      {selected && (
        <div className="flex flex-col items-end gap-2">
          <Button
            type="button"
            disabled={busy}
            onClick={checkout}
            className="h-11 w-auto rounded-md px-6 bg-primary text-sm font-semibold text-primary-foreground hover:bg-primary/90"
          >
            {busy ? 'Opening Stripe…' : 'Continue to Stripe'}
            <ArrowRight aria-hidden="true" className="size-4" />
          </Button>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Renews {selected.cycle} until cancelled. We’ll email your password setup link after payment.
          </p>
        </div>
      )}
    </section>
  )
}
