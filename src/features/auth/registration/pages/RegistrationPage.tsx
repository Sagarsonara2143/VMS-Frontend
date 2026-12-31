import { RegistrationSuccess } from '../components/RegistrationSuccess'
import { ResumePayment } from '@/features/tenants/ResumePayment'
import { AlertCircle, ArrowLeft, ArrowRight } from 'lucide-react'
import { VerificationCodeInput } from '@/shared/components/forms/VerificationCodeInput'
import { Alert, AlertDescription } from '@/shared/components/ui/alert'
import { Button } from '@/shared/components/ui/button'
import { FormFields } from '@/shared/components/forms/FormDialog'
import { companySteps } from '@/features/tenants/applicationFields'
import { CompanyFields } from '@/features/tenants/CompanyFields'
import { StepIndicator } from '@/shared/components/onboarding/StepIndicator'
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
    return <RegistrationSuccess application={application} titleRef={titleRef} />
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
    <section className="mx-auto my-auto w-full max-w-[48rem] space-y-6">
      <div className="pb-5 sm:pb-7">
        <StepIndicator labels={REGISTRATION_LABELS} currentStep={step} />
      </div>

      <form noValidate method="post" onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-2">
        <h1
          ref={titleRef}
          tabIndex={-1}
          className="text-xl font-semibold tracking-tight text-foreground outline-none sm:text-2xl"
        >
          {isVerifying ? 'Verify your email' : currentMeta?.title}
        </h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          {isVerifying
            ? 'Enter the 6-digit code sent to ' + application.admin_email + '.'
            : currentMeta?.hint}
        </p>
      </div>

        {companySteps.map(({ label, names }, index) => (
          <div key={label} hidden={step !== index}>
            <FormFields
              aria-label={label}
              disabled={busy || step !== index}
            >
              <CompanyFields onCodeChange={codeChanged} errors={errors} names={names} />
            </FormFields>
          </div>
        ))}

        {isVerifying && (
          <div className="space-y-4">

            <fieldset
              disabled={busy || resending || !expiry.seconds}
              className="m-0 grid gap-4 border-0 p-0"
            >
              <VerificationCodeInput key={expiresAt} error={errors.verification_code} />
            </fieldset>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 text-sm tabular-nums text-muted-foreground">
              {expiry.seconds > 0 ? (
                <span role="timer">Expires in {expiry.label}</span>
              ) : (
                <span role="status">Code expired. Request a new one.</span>
              )}
              <button
                type="button"
                disabled={busy || resending || cooldown.seconds > 0}
                onClick={handleResend}
                className="inline-flex min-h-9 items-center rounded-md border border-primary/20 bg-primary/5 px-3 py-1.5 text-sm font-semibold text-primary transition-colors hover:bg-primary/10 disabled:cursor-not-allowed disabled:border-transparent disabled:bg-transparent disabled:text-muted-foreground"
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

        <div className="flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
      <button
        type="button"
        disabled={busy || resending}
        onClick={handleBack}
        className="flex min-h-11 items-center gap-2 rounded-md px-2 sm:px-4 text-sm font-semibold text-primary underline-offset-4 hover:underline disabled:opacity-50"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        {isVerifying ? 'Edit contact details' : step ? 'Previous step' : 'Back to sign in'}
      </button>
        <Button
          disabled={busy || resending || (isVerifying && !expiry.seconds)}
          type="submit"
          className="h-12 shrink-0 rounded-md px-5 bg-primary text-sm font-semibold text-primary-foreground hover:bg-primary/90"
        >
          {submitLabel}
          <ArrowRight aria-hidden="true" className="size-4" />
        </Button>
        </div>
      </form>
      {step === 0 && taken && <ResumePayment code={taken} />}


    </section>
  )
}
