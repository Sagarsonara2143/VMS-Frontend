import { Outlet } from 'react-router-dom'
import { ShieldCheck } from 'lucide-react'
import { ConnectionStatus } from '@/shared/components/feedback/ConnectionStatus'

export function OnboardingLayout() {
  return (
    <main className="min-h-svh bg-muted/40 p-3 sm:p-5">
      <div className="mx-auto grid min-h-[calc(100svh-2.5rem)] max-w-[1500px] overflow-hidden rounded-3xl border border-border/60 bg-card shadow-lg md:grid-cols-[40%_minmax(0,1fr)] lg:grid-cols-[42%_minmax(0,1fr)]">
        <aside className="relative flex flex-col overflow-hidden rounded-3xl bg-sidebar p-6 text-sidebar-foreground lg:p-8">
          <div className="flex items-center gap-3 font-semibold">
            <img src="/vms.svg" alt="" className="size-9" />VMS
            <span className="border-l border-white/25 pl-3 text-xs font-normal">Visitor Management System</span>
          </div>
          <h2 className="mt-10 text-3xl font-semibold tracking-tight md:mt-10 lg:text-4xl">Welcome to<br /><span className="text-(--mint)">client onboarding</span></h2>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/80">Register your organization, verify your email, and select a subscription to activate your VMS workspace.</p>
          <div aria-hidden="true" className="-mx-4 my-6 hidden min-h-72 flex-1 bg-[url('/arrival.svg')] bg-cover bg-center bg-no-repeat md:block" />
          <p className="mt-auto hidden items-center gap-3 text-sm md:flex"><ShieldCheck className="size-6 text-(--mint)" />Secure registration</p>
        </aside>
        <div className="flex min-w-0 flex-col px-5 py-5 sm:px-7 lg:px-10">
          <ConnectionStatus className="mb-6 self-end" />
          <div className="flex flex-1 flex-col justify-center py-6"><Outlet /></div>
        </div>
      </div>
    </main>
  )
}
