import { ResumePayment } from '../ResumePayment'
import { AlertCircle, ArrowLeft, ArrowRight, CheckCircle2, Mail } from 'lucide-react'
import { TextField } from '@/shared/components/forms/TextField'
import { Alert, AlertDescription } from '@/shared/components/ui/alert'
import { Button } from '@/shared/components/ui/button'
import { companySteps } from '../applicationFields'
import { CompanyFields } from '../CompanyFields'
import { RegistrationStepper } from '../components/RegistrationStepper'
import { REGISTRATION_LABELS, useRegistration } from '../hooks/useRegistration'

export function RegistrationPage({ back }: { back: () => void }) {
  const {
    taken,
    codeChanged,
    isVerified,
    step,
    application,
    errors,
    busy,
    resending,
    error,
    notice,
    expiresAt,
    expiry,
    cooldown,
    isVerifying,
    isLastDetails,
    titleRef,
    handleSubmit,
    handleResend,
    handleBack,
  } = useRegistration(back)

  if (isVerified) {
    return (
      <section className="mx-auto my-auto w-full max-w-[34rem] space-y-6">
        <span className="grid size-16 place-items-center rounded-full bg-success-bg text-primary">
          <CheckCircle2 aria-hidden="true" className="size-9" />
        </span>
        <div className="space-y-2">
          <h1 ref={titleRef} tabIndex={-1} className="text-3xl font-semibold tracking-tight text-foreground">
            Email verified successfully
          </h1>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Your company registration is saved. Check the inbox for{' '}
            <strong className="break-all text-foreground">{application.admin_email}</strong>.
          </p>
        </div>
        <div className="flex items-start gap-3 rounded-2xl bg-success-bg p-4 text-sm leading-relaxed">
          <Mail aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-primary" />
          <div className="space-y-2">
            <p>
              Open the email titled <strong>“Choose a plan for your VMS company”</strong> and select{' '}
              <strong>Continue to plans</strong>. Choose a plan and complete payment to activate your workspace.
            </p>
            <p>The link expires in 7 days. If you don’t see the email, check your spam folder.</p>
          </div>
        </div>
      </section>
    )
  }

  const currentMeta = isVerifying ? null : companySteps[step]
  const submitLabel = busy
    ? 'Please wait…'
    : isVerifying
      ? 'Verify email'
      : isLastDetails
        ? 'Send verification code'
        : 'Continue'

  return (
    <section className="mx-auto my-auto w-full max-w-[34rem] space-y-6">
      <RegistrationStepper labels={REGISTRATION_LABELS} currentStep={step} />

      <div className="space-y-2">
        <h1
          ref={titleRef}
          tabIndex={-1}
          className="text-3xl font-semibold tracking-tight text-foreground outline-none"
        >
          {isVerifying ? 'Verify your email' : currentMeta?.title}
        </h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          {isVerifying
            ? 'Enter the 12-character code sent to ' + application.admin_email + '.'
            : currentMeta?.hint}
        </p>
      </div>

      <form method="post" onSubmit={handleSubmit} className="space-y-5">
        {companySteps.map(({ label, names }, index) => (
          <div key={label} hidden={step !== index}>
            <fieldset
              aria-label={label}
              disabled={busy || step !== index}
              className="m-0 grid min-w-0 grid-cols-1 gap-4 border-0 p-0 sm:grid-cols-2"
            >
              <CompanyFields onCodeChange={codeChanged} errors={errors} names={names} />
            </fieldset>
          </div>
        ))}

        {isVerifying && (
          <div className="space-y-4">
            <fieldset
              disabled={busy || resending || !expiry.seconds}
              className="m-0 grid gap-4 border-0 p-0"
            >
              <TextField
                key={expiresAt}
                error={errors.verification_code}
                id="verification_code"
                name="verification_code"
                label="Verification code"
                autoComplete="one-time-code"
                spellCheck={false}
                pattern="[a-fA-F0-9]{12}"
                maxLength={12}
                required
                className="tracking-[0.18em] tabular-nums"
              />
            </fieldset>

            <div className="flex flex-wrap items-center justify-between gap-2 text-sm tabular-nums text-muted-foreground">
              {expiry.seconds > 0 ? (
                <span role="timer">Expires in {expiry.label}</span>
              ) : (
                <span role="status">Code expired. Request a new one.</span>
              )}
              <button
                type="button"
                disabled={busy || resending || cooldown.seconds > 0}
                onClick={handleResend}
                className="font-semibold text-primary underline-offset-4 hover:underline disabled:text-muted-foreground disabled:no-underline"
              >
                {resending
                  ? 'Sending…'
                  : cooldown.seconds
                    ? 'Resend in ' + cooldown.label
                    : 'Resend code'}
              </button>
            </div>

            {notice && (
              <p role="status" className="text-sm text-muted-foreground">
                {notice}
              </p>
            )}
          </div>
        )}

        {error && (
          <Alert variant="destructive" className="border-destructive/20 bg-(--alert-bg)">
            <AlertCircle aria-hidden="true" className="size-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <Button
          disabled={busy || resending || (isVerifying && !expiry.seconds)}
          type="submit"
          className="h-12 w-full rounded-lg bg-primary text-sm font-semibold text-primary-foreground hover:bg-primary/90"
        >
          {submitLabel}
          <ArrowRight aria-hidden="true" className="size-4" />
        </Button>
      </form>
      {step === 0 && taken && <ResumePayment code={taken} />}

      <button
        type="button"
        disabled={busy || resending}
        onClick={handleBack}
        className="mx-auto flex items-center gap-2 text-sm font-semibold text-primary underline-offset-4 hover:underline disabled:opacity-50"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        {isVerifying ? 'Edit contact details' : step ? 'Previous step' : 'Back to sign in'}
      </button>
    </section>
  )
}
