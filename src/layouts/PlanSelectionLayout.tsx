import { Outlet } from 'react-router-dom'
import { CreditCard, ShieldCheck } from 'lucide-react'
import { ConnectionStatus } from '@/shared/components/feedback/ConnectionStatus'

export function PlanSelectionLayout() {
  return (
    <main className="min-h-svh bg-muted/40 p-3 sm:p-5 lg:h-svh lg:overflow-hidden">
      <div className="mx-auto grid min-h-[calc(100svh-2.5rem)] lg:h-full lg:min-h-0 max-w-[1600px] overflow-hidden rounded-3xl border bg-card shadow-sm lg:grid-cols-[26%_minmax(0,1fr)]">
        <aside className="flex flex-col overflow-hidden bg-sidebar p-6 xl:p-8 text-sidebar-foreground">
          <div className="flex items-center gap-3 text-xl font-semibold"><img src="/vms.svg" alt="" className="size-9" />VMS</div>
          <div className="mt-6 space-y-3 lg:mt-6">
            <CreditCard aria-hidden="true" className="size-7 text-(--mint)" />
            <h2 className="text-3xl font-semibold tracking-tight">A plan for your<br /><span className="text-(--mint)">organization</span></h2>
            <p className="text-sm leading-relaxed text-white/75">Compare available subscriptions and choose the capacity your team needs.</p>
          </div>
          <div className="-mx-4 mt-4 hidden min-h-0 flex-1 items-end justify-center lg:flex">
            <div className="flex h-full w-full items-end justify-center overflow-hidden rounded-t-full">
              <img src="/arrival.svg" alt="" width="800" height="660"
                className="block max-h-full w-full object-contain" />
            </div>
          </div>
          <p className="mt-4 flex items-center gap-2 text-xs text-white/80"><ShieldCheck className="size-5" />Secure payment through Stripe</p>
        </aside>
        <div className="flex min-w-0 flex-col p-5 sm:p-6">
          <ConnectionStatus className="mb-3 self-end" />
          <div className="flex flex-1 flex-col justify-start py-1"><Outlet /></div>
        </div>
      </div>
    </main>
  )
}
