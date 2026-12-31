import { useEffect, useState } from 'react'
import { RefreshCw } from 'lucide-react'
import { ApiError } from '@/shared/services/api/client'
import { checkHealth } from '@/shared/services/api/health'
import { cn } from '@/shared/utils/cn'

type ConnectionState = 'checking' | 'connected' | 'unavailable' | 'starting'

const messages: Record<ConnectionState, [string, string]> = {
  checking: ['Checking connection…', 'Waiting for the visitor management service.'],
  connected: ['API connected', 'The service and database are responding.'],
  starting: ['Service unavailable', 'The service is responding but is not ready. Try again shortly.'],
  unavailable: ['Connection failed', 'Check that the backend is running, then try again.'],
}

const dotStyles: Record<ConnectionState, string> = {
  checking: 'bg-muted-foreground',
  connected: 'bg-primary ring-4 ring-primary/15',
  starting: 'bg-destructive',
  unavailable: 'bg-destructive',
}

export function ConnectionStatus({ className }: { className?: string }) {
  const [attempt, setAttempt] = useState(0)
  const [state, setState] = useState<ConnectionState>('checking')
  const [reference, setReference] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    checkHealth(signal).then(
      () => {
        if (!signal.aborted) setState('connected')
      },
      (error: unknown) => {
        if (signal.aborted) return
        setReference(error instanceof ApiError ? error.requestId : null)
        setState(error instanceof ApiError && error.status === 503 ? 'starting' : 'unavailable')
      },
    )
    return () => controller.abort()
  }, [attempt])

  function retry() {
    setState('checking')
    setReference(null)
    setAttempt((previous) => previous + 1)
  }

  return (
    <section
      aria-label="Connection status"
      className={cn('flex items-center gap-1 text-xs', className)}
    >
      <div role="status" aria-live="polite" className="min-w-0 text-right">
        <strong className="flex items-center justify-end gap-2 font-medium text-muted-foreground">
          <span aria-hidden="true" className={cn('size-2 shrink-0 rounded-full', dotStyles[state])} />
          {messages[state][0]}
        </strong>
        {state !== 'connected' && (
          <p className="mt-0.5 text-muted-foreground">{messages[state][1]}</p>
        )}
        {reference && (
          <small className="block text-muted-foreground">Request ID {reference}</small>
        )}
      </div>
      <button
        type="button"
        onClick={retry}
        disabled={state === 'checking'}
        aria-label="Check connection again"
        title="Check connection again"
        className="grid size-9 shrink-0 place-items-center rounded-md text-muted-foreground transition-colors hover:text-primary disabled:opacity-50"
      >
        <RefreshCw aria-hidden="true" className={cn('size-3.5', state === 'checking' && 'animate-spin')} />
      </button>
    </section>
  )
}
