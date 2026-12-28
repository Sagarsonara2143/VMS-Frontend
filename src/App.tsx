import { useEffect, useState } from 'react'
import { ApiError } from '@/shared/services/api/client'
import { checkHealth } from '@/shared/services/api/health'
import { Icon } from '@/shared/components/Icon'
import { AuthLayout } from '@/layouts/AuthLayout'
import { LoginPage } from '@/pages/auth/LoginPage'
import './App.css'

type State = 'checking' | 'connected' | 'unavailable' | 'starting'

const messages: Record<State, [string, string]> = {
  checking: ['Checking connection…', 'Waiting for the visitor management service.'],
  connected: ['System online', 'The service and database are responding.'],
  starting: ['Service unavailable', 'The service is responding but is not ready. Try again shortly.'],
  unavailable: ['Connection failed', 'Check that the backend is running, then try again.'],
}

function App() {
  const [attempt, setAttempt] = useState(0)
  const [state, setState] = useState<State>('checking')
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
    <AuthLayout>
      <LoginPage />
      <section className="connection" aria-label="Connection status">
        <div role="status" aria-live="polite">
          <strong data-state={state}>{messages[state][0]}</strong>
          {state !== 'connected' && <p>{messages[state][1]}</p>}
          {reference && <small>Request ID {reference}</small>}
        </div>
        <button type="button" onClick={retry} disabled={state === 'checking'}
          aria-label="Check connection again" title="Check connection again">
          <Icon name="refresh" />
        </button>
      </section>
    </AuthLayout>
  )
}

export default App
