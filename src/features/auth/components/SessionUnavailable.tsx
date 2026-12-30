import { Button } from '@/shared/components/ui/button'
import { useAuth } from '../hooks/useAuth'

type SessionUnavailableProps = {
  onRetry?: () => void
}

export function SessionUnavailable({ onRetry }: SessionUnavailableProps) {
  const { retrySession, isBusy } = useAuth()

  return (
    <section className="mx-auto w-full max-w-md space-y-5" aria-labelledby="session-unavailable-title">
      <div className="space-y-2">
        <h1
          id="session-unavailable-title"
          className="text-3xl font-semibold tracking-tight text-foreground"
        >
          Session unavailable
        </h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Check your connection and retry.
        </p>
      </div>
      <Button
        type="button"
        disabled={isBusy}
        onClick={onRetry ?? retrySession}
        className="h-12 w-full rounded-lg bg-primary text-sm font-semibold text-primary-foreground hover:bg-primary/90 sm:w-auto sm:px-6"
      >
        Retry session
      </Button>
    </section>
  )
}
