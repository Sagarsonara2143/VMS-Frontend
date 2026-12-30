import { Button } from '@/shared/components/ui/button'
import { useAuth } from '../hooks/useAuth'

export function RecoveryCodesPage() {
  const { recoveryCodes, acknowledgeRecoveryCodes } = useAuth()

  if (!recoveryCodes.length) return null

  return (
    <section
      className="mx-auto my-auto w-full max-w-[26.5rem] space-y-5"
      aria-labelledby="recovery-codes-title"
    >
      <div className="space-y-2">
        <h1
          id="recovery-codes-title"
          className="text-3xl font-semibold tracking-tight text-foreground"
        >
          Save recovery codes
        </h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Store these privately. Each works once and this list will not appear again.
        </p>
      </div>

      <ul className="list-none space-y-1 rounded-lg bg-muted p-4 font-mono text-sm leading-relaxed text-foreground">
        {recoveryCodes.map((code) => (
          <li key={code} className="break-all">
            {code}
          </li>
        ))}
      </ul>

      <Button
        type="button"
        onClick={acknowledgeRecoveryCodes}
        className="h-12 w-full rounded-lg bg-primary text-sm font-semibold text-primary-foreground hover:bg-primary/90 sm:w-auto sm:px-6"
      >
        I saved my codes
      </Button>
    </section>
  )
}
