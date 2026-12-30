import type { RefObject } from 'react'
import { CheckCircle2, Mail } from 'lucide-react'

export function RegistrationSuccess({ application, titleRef }: {
  application: Record<string, string>; titleRef: RefObject<HTMLHeadingElement | null>
}) {
  return (
    <section className="mx-auto my-auto w-full max-w-xl space-y-7 py-6">
      <div className="space-y-3">
        <p className="inline-flex items-center gap-2 text-sm font-medium leading-5 text-success">
          <CheckCircle2 aria-hidden="true" strokeWidth={2} className="size-4 shrink-0" />
          <span>Email confirmed</span>
        </p>
        <div className="space-y-2">
          <h1 ref={titleRef} tabIndex={-1} className="text-2xl font-semibold tracking-tight text-foreground outline-none sm:text-3xl">
            You’re ready to choose a plan
          </h1>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Your company details have been saved. Complete the next step using the plan selection email.
          </p>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <div className="flex items-start gap-3 border-b border-border/60 bg-muted/40 px-5 py-4">
          <Mail aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-primary" />
          <div className="min-w-0 space-y-1">
            <p className="text-xs text-muted-foreground">Check your inbox</p>
            <p className="break-words text-sm font-semibold text-foreground [overflow-wrap:anywhere]">{application.admin_email}</p>
          </div>
        </div>
        <ol className="space-y-4 p-5">
          {[
            ['Open your plan selection email', 'Look for “Choose a plan for your VMS company”.'],
            ['Choose the right plan', 'Select “Continue to plans” in the email to compare subscriptions.'],
            ['Activate your workspace', 'Complete payment to continue setting up your company.'],
          ].map(([title, description], index) => (
            <li key={title} className="flex items-start gap-3">
              <span className="grid size-6 shrink-0 place-items-center rounded-full bg-primary/10 text-xs font-semibold text-primary">{index + 1}</span>
              <div className="space-y-1">
                <p className="text-sm font-medium text-foreground">{title}</p>
                <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
      <p className="text-xs leading-relaxed text-muted-foreground">
        The email link is valid for 7 days. Can’t find it? Check your spam or junk folder.
      </p>
    </section>
  )
}
